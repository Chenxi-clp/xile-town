import base from '../vite.config.js'
// 截图自查用：文件改了照样生效（刷新页面就是新的），但不会主动把正在截图的页面刷掉
export default (env) => {
  const c = typeof base === 'function' ? base(env) : base
  return { ...c, server: { ...c.server, hmr: false } }
}
