import base from './vite.config.js'

// 跑全量测试用：关掉热更新和文件监视，测试期间别的助手改文件也不会把页面刷掉
export default (env) => {
  const c = typeof base === 'function' ? base(env) : base
  return { ...c, server: { ...c.server, hmr: false, watch: { ignored: ['**/*'] } } }
}
