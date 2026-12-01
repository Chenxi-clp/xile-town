# 喜乐小镇 Android 外壳

一个全屏 WebView，加载 `app/src/main/assets/web/` 里的离线网页
（地址 `https://appassets.androidplatform.net/web/index.html`）。

## 构建
`export JAVA_HOME=/opt/homebrew/opt/openjdk@17/libexec/openjdk.jdk/Contents/Home && ./gradlew assembleRelease`
或直接跑 `../tools/build_apk.sh`。签名用本目录 `keystore.properties` + `keystore/xile-release.jks`（务必备份，见 keystore/备份说明.txt）。

## JS 桥约定
网页调用：`XileNative.call(id, method, argsJson)`（三个参数都是字符串）。
原生异步回复：`window.__xileNativeReply(id, ok, resultJson)`，ok 为 true/false，resultJson 为 JSON 字符串，出错时为 `{"error":"..."}`。

方法：
1. `http`：args `{method,url,headers,body?,bodyBase64?,responseType?("text"|"base64"),timeoutMs?}` → `{status,headers(小写key),body? | bodyBase64?}`。GET/HEAD 不带 body，其它方法可带；默认超时 30 秒。
2. `saveFile`：`{name,mime,base64}` → `{saved:true|false}`（取消为 false）。
3. `openFile`：`{mime?}` → `{name,base64}` 或 `{cancelled:true}`。
4. `shareText`：`{text,title?}` → `{}`。
5. `deviceInfo`：→ `{installId,model,manufacturer,versionName,versionCode}`。
6. `exitApp`：→ `{}`，然后关闭页面。

同一时间只允许一个文件选择器（saveFile/openFile），重复调用会返回 error。

## 网页需要提供的钩子（可选）
- `window.__xileBack()`：返回 true 表示网页已处理返回键；否则 App 退到后台。
- `window.__xileLifecycle('pause'|'resume')`：切后台/回前台通知。
