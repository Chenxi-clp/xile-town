import { defineConfig } from 'vite'

// base './'：打包后用相对路径，APK 里从 assets/web/ 加载
// __AUDIO_EXT__：配音后缀。开发时直接用 public 里的 mp3；打包后 tools/compress_audio.py 会把它们转成 ogg（Opus）
export default defineConfig(({ command }) => ({
  base: './',
  define: { __AUDIO_EXT__: JSON.stringify(command === 'build' ? 'ogg' : 'mp3') },
  build: { outDir: 'dist', assetsInlineLimit: 0, chunkSizeWarningLimit: 3000 },
  server: { host: true },
}))
