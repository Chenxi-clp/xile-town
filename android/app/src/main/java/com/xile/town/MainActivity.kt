package com.xile.town

import android.Manifest
import android.annotation.SuppressLint
import android.content.Intent
import android.content.pm.ApplicationInfo
import android.content.pm.PackageManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.util.Base64
import android.view.View
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.PermissionRequest
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.ComponentActivity
import androidx.activity.OnBackPressedCallback
import androidx.activity.result.contract.ActivityResultContracts
import androidx.core.view.WindowCompat
import androidx.core.view.WindowInsetsCompat
import androidx.core.view.WindowInsetsControllerCompat
import androidx.webkit.WebViewAssetLoader
import okhttp3.MediaType.Companion.toMediaTypeOrNull
import okhttp3.OkHttpClient
import okhttp3.Request
import okhttp3.RequestBody.Companion.toRequestBody
import org.json.JSONObject
import java.util.UUID
import java.util.concurrent.Executors
import java.util.concurrent.TimeUnit

class MainActivity : ComponentActivity() {

    private lateinit var webView: WebView
    private val executor = Executors.newFixedThreadPool(2)
    private val client = OkHttpClient()

    // 同一时间只允许一个文件选择器
    private var pendingId: String? = null
    private var pendingBytes: ByteArray? = null
    private var fileCallback: ValueCallback<Array<Uri>>? = null
    private var pendingPermission: PermissionRequest? = null

    private val micLauncher = registerForActivityResult(ActivityResultContracts.RequestPermission()) { granted ->
        val req = pendingPermission
        pendingPermission = null
        if (req != null) {
            if (granted) req.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) else req.deny()
        }
    }

    private val saveLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val id = pendingId ?: return@registerForActivityResult
        val bytes = pendingBytes
        pendingId = null
        pendingBytes = null
        val uri = r.data?.data
        if (r.resultCode != RESULT_OK || uri == null || bytes == null) {
            reply(id, true, """{"saved":false}""")
            return@registerForActivityResult
        }
        executor.execute {
            try {
                contentResolver.openOutputStream(uri, "wt")!!.use { it.write(bytes) }
                reply(id, true, """{"saved":true}""")
            } catch (e: Throwable) {
                replyError(id, e)
            }
        }
    }

    private val openLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val id = pendingId ?: return@registerForActivityResult
        pendingId = null
        val uri = r.data?.data
        if (r.resultCode != RESULT_OK || uri == null) {
            reply(id, true, """{"cancelled":true}""")
            return@registerForActivityResult
        }
        executor.execute {
            try {
                var name = "file"
                contentResolver.query(uri, arrayOf(android.provider.OpenableColumns.DISPLAY_NAME), null, null, null)?.use {
                    if (it.moveToFirst()) name = it.getString(0) ?: name
                }
                val bytes = contentResolver.openInputStream(uri)!!.use { it.readBytes() }
                val o = JSONObject()
                o.put("name", name)
                o.put("base64", Base64.encodeToString(bytes, Base64.NO_WRAP))
                reply(id, true, o.toString())
            } catch (e: Throwable) {
                replyError(id, e)
            }
        }
    }

    private val chooserLauncher = registerForActivityResult(ActivityResultContracts.StartActivityForResult()) { r ->
        val cb = fileCallback
        fileCallback = null
        cb?.onReceiveValue(
            if (r.resultCode == RESULT_OK) WebChromeClient.FileChooserParams.parseResult(r.resultCode, r.data) else null
        )
    }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        WindowCompat.setDecorFitsSystemWindows(window, false)
        if (Build.VERSION.SDK_INT >= 28) {
            window.attributes.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }

        val debuggable = (applicationInfo.flags and ApplicationInfo.FLAG_DEBUGGABLE) != 0
        if (debuggable) WebView.setWebContentsDebuggingEnabled(true)

        webView = WebView(this)
        webView.setBackgroundColor(0xFFF3E3C3.toInt())
        setContentView(webView)
        hideSystemBars()

        val loader = WebViewAssetLoader.Builder()
            .addPathHandler("/web/", WebViewAssetLoader.AssetsPathHandler(this).let { h ->
                WebViewAssetLoader.PathHandler { path -> h.handle("web/$path") }
            })
            .build()

        webView.settings.apply {
            javaScriptEnabled = true
            domStorageEnabled = true
            @Suppress("DEPRECATION")
            databaseEnabled = true
            mediaPlaybackRequiresUserGesture = false
            textZoom = 100
            allowFileAccess = false
            allowContentAccess = false
            setSupportZoom(false)
            builtInZoomControls = false
            displayZoomControls = false
            cacheMode = WebSettings.LOAD_DEFAULT
        }
        webView.overScrollMode = View.OVER_SCROLL_NEVER
        webView.isHapticFeedbackEnabled = false
        // 不拦截长按：拦截后网页收到的按压会被中途取消，家长锁"长按 3 秒"就进不去。
        // 长按菜单和选字已经在网页里屏蔽（contextmenu + user-select: none）。

        webView.webViewClient = object : WebViewClient() {
            override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse? =
                loader.shouldInterceptRequest(request.url)
        }
        webView.webChromeClient = object : WebChromeClient() {
            override fun onPermissionRequest(request: PermissionRequest) {
                runOnUiThread {
                    if (!request.resources.contains(PermissionRequest.RESOURCE_AUDIO_CAPTURE)) {
                        request.deny()
                        return@runOnUiThread
                    }
                    if (checkSelfPermission(Manifest.permission.RECORD_AUDIO) == PackageManager.PERMISSION_GRANTED) {
                        request.grant(arrayOf(PermissionRequest.RESOURCE_AUDIO_CAPTURE))
                    } else {
                        pendingPermission?.deny()
                        pendingPermission = request
                        micLauncher.launch(Manifest.permission.RECORD_AUDIO)
                    }
                }
            }

            override fun onShowFileChooser(
                view: WebView,
                callback: ValueCallback<Array<Uri>>,
                params: FileChooserParams
            ): Boolean {
                fileCallback?.onReceiveValue(null)
                fileCallback = callback
                return try {
                    chooserLauncher.launch(params.createIntent())
                    true
                } catch (e: Throwable) {
                    fileCallback = null
                    callback.onReceiveValue(null)
                    true
                }
            }
        }
        webView.addJavascriptInterface(Bridge(), "XileNative")

        onBackPressedDispatcher.addCallback(this, object : OnBackPressedCallback(true) {
            override fun handleOnBackPressed() {
                webView.evaluateJavascript("window.__xileBack ? String(window.__xileBack()) : 'false'") { r ->
                    val v = r?.trim('"')
                    if (v != "true") moveTaskToBack(true)
                }
            }
        })

        if (savedInstanceState == null) {
            webView.loadUrl("https://appassets.androidplatform.net/web/index.html")
        } else {
            webView.restoreState(savedInstanceState)
        }
    }

    override fun onSaveInstanceState(outState: Bundle) {
        super.onSaveInstanceState(outState)
        webView.saveState(outState)
    }

    private fun hideSystemBars() {
        val c = WindowInsetsControllerCompat(window, window.decorView)
        c.systemBarsBehavior = WindowInsetsControllerCompat.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
        c.hide(WindowInsetsCompat.Type.systemBars())
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) hideSystemBars()
    }

    override fun onPause() {
        webView.evaluateJavascript("window.__xileLifecycle && window.__xileLifecycle('pause')", null)
        webView.onPause()
        super.onPause()
    }

    override fun onResume() {
        super.onResume()
        webView.onResume()
        webView.evaluateJavascript("window.__xileLifecycle && window.__xileLifecycle('resume')", null)
    }

    override fun onDestroy() {
        executor.shutdown()
        fileCallback?.onReceiveValue(null)
        fileCallback = null
        webView.removeJavascriptInterface("XileNative")
        webView.destroy()
        super.onDestroy()
    }

    // ---------- JS bridge ----------

    private fun reply(id: String, ok: Boolean, resultJson: String) {
        runOnUiThread {
            if (isDestroyed) return@runOnUiThread
            webView.evaluateJavascript(
                "window.__xileNativeReply(" + JSONObject.quote(id) + "," + ok + "," + JSONObject.quote(resultJson) + ")",
                null
            )
        }
    }

    private fun replyError(id: String, e: Throwable) {
        val o = JSONObject()
        o.put("error", e.message ?: e.javaClass.simpleName)
        reply(id, false, o.toString())
    }

    inner class Bridge {
        @JavascriptInterface
        fun call(id: String, method: String, argsJson: String) {
            try {
                executor.execute {
                    try {
                        dispatch(id, method, JSONObject(argsJson))
                    } catch (e: Throwable) {
                        replyError(id, e)
                    }
                }
            } catch (e: Throwable) {
                // executor 已关闭（Activity 销毁中）
            }
        }
    }

    private fun dispatch(id: String, method: String, args: JSONObject) {
        when (method) {
            "http" -> reply(id, true, doHttp(args))
            "saveFile" -> {
                val bytes = Base64.decode(args.getString("base64"), Base64.DEFAULT)
                val intent = Intent(Intent.ACTION_CREATE_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = args.optString("mime", "application/octet-stream").ifEmpty { "application/octet-stream" }
                    putExtra(Intent.EXTRA_TITLE, args.optString("name", "file"))
                }
                runOnUiThread {
                    if (pendingId != null) {
                        replyError(id, IllegalStateException("another picker is pending"))
                    } else {
                        pendingId = id
                        pendingBytes = bytes
                        try {
                            saveLauncher.launch(intent)
                        } catch (e: Throwable) {
                            pendingId = null
                            pendingBytes = null
                            replyError(id, e)
                        }
                    }
                }
            }
            "openFile" -> {
                val intent = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
                    addCategory(Intent.CATEGORY_OPENABLE)
                    type = args.optString("mime", "*/*").ifEmpty { "*/*" }
                }
                runOnUiThread {
                    if (pendingId != null) {
                        replyError(id, IllegalStateException("another picker is pending"))
                    } else {
                        pendingId = id
                        try {
                            openLauncher.launch(intent)
                        } catch (e: Throwable) {
                            pendingId = null
                            replyError(id, e)
                        }
                    }
                }
            }
            "shareText" -> {
                val send = Intent(Intent.ACTION_SEND).apply {
                    type = "text/plain"
                    putExtra(Intent.EXTRA_TEXT, args.optString("text"))
                }
                val chooser = Intent.createChooser(send, args.optString("title", "").ifEmpty { null })
                runOnUiThread { startActivity(chooser) }
                reply(id, true, "{}")
            }
            "deviceInfo" -> {
                val prefs = getSharedPreferences("xile", MODE_PRIVATE)
                var iid = prefs.getString("installId", null)
                if (iid == null) {
                    iid = UUID.randomUUID().toString()
                    prefs.edit().putString("installId", iid).apply()
                }
                val pi = packageManager.getPackageInfo(packageName, 0)
                val o = JSONObject()
                o.put("installId", iid)
                o.put("model", Build.MODEL)
                o.put("manufacturer", Build.MANUFACTURER)
                o.put("versionName", pi.versionName)
                o.put("versionCode", if (Build.VERSION.SDK_INT >= 28) pi.longVersionCode else @Suppress("DEPRECATION") pi.versionCode.toLong())
                reply(id, true, o.toString())
            }
            "exitApp" -> {
                reply(id, true, "{}")
                runOnUiThread { finish() }
            }
            else -> replyError(id, IllegalArgumentException("unknown method: $method"))
        }
    }

    private fun doHttp(a: JSONObject): String {
        val method = a.optString("method", "GET").uppercase()
        val url = a.getString("url")
        val timeout = a.optLong("timeoutMs", 30000L)
        val c = client.newBuilder()
            .connectTimeout(timeout, TimeUnit.MILLISECONDS)
            .readTimeout(timeout, TimeUnit.MILLISECONDS)
            .writeTimeout(timeout, TimeUnit.MILLISECONDS)
            .callTimeout(0, TimeUnit.MILLISECONDS)
            .build()

        var contentType: String? = null
        val rb = Request.Builder().url(url)
        a.optJSONObject("headers")?.let { h ->
            for (k in h.keys()) {
                val v = h.optString(k)
                if (k.equals("content-type", true)) contentType = v else rb.header(k, v)
            }
        }
        val bytes: ByteArray? = when {
            method == "GET" || method == "HEAD" -> null
            a.has("bodyBase64") && !a.isNull("bodyBase64") -> Base64.decode(a.getString("bodyBase64"), Base64.DEFAULT)
            a.has("body") && !a.isNull("body") -> a.getString("body").toByteArray(Charsets.UTF_8)
            else -> null
        }
        val body = when {
            bytes != null -> bytes.toRequestBody(contentType?.toMediaTypeOrNull())
            method in setOf("POST", "PUT", "PATCH", "PROPPATCH", "REPORT") ->
                ByteArray(0).toRequestBody(contentType?.toMediaTypeOrNull())
            else -> null
        }
        rb.method(method, body)

        c.newCall(rb.build()).execute().use { resp ->
            val out = JSONObject()
            out.put("status", resp.code)
            val hs = JSONObject()
            for (name in resp.headers.names()) {
                hs.put(name.lowercase(), resp.headers.values(name).joinToString(", "))
            }
            out.put("headers", hs)
            val rbytes = resp.body?.bytes() ?: ByteArray(0)
            if (a.optString("responseType", "text") == "base64") {
                out.put("bodyBase64", Base64.encodeToString(rbytes, Base64.NO_WRAP))
            } else {
                out.put("body", String(rbytes, Charsets.UTF_8))
            }
            return out.toString()
        }
    }
}
