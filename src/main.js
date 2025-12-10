import { createApp } from 'vue'
import App from './App.vue'
import router from './router/index.js'
import { pinia } from './store'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import './assets/styles/global.css'
import './assets/styles/theme-modern.css'
import './assets/styles/theme-diffuse.css'
import './assets/styles/theme-scheme.css'

const app = createApp(App)


app.use(pinia)
app.use(router)
app.use(ElementPlus)

// 强制使用“现代-浅色”的霓虹渐变极简留白风格
try {
  const root = document.documentElement
  root.setAttribute('data-theme', 'modern')
  root.setAttribute('data-scheme', 'light')
} catch {}

app.mount('#app')
