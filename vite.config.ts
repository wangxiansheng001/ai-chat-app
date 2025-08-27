import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': { // 为以 "/api" 开头的请求路径设置代理
        target: 'https://deepseek-worker.903787149.workers.dev', // 线上接口的基础地址
        changeOrigin: true, // 修改请求头中的 Origin 为目标地址，通常需要设置为 true
        // rewrite: (path) => path.replace(/^\/api/, ''), // 可选，重写请求路径
        secure: false,
        // 可选：添加超时设置
        timeout: 60000,
        bypass(req) {
          console.log('代理请求:', req.url) // 打印被代理的请求
        }
        // configure: (proxy) => {
        //   proxy.on('proxyReq', (req) => {
        //     console.log('Proxying:', req.path)
        //   })
        // }
      }
    }
  }
})
