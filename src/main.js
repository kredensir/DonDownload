import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import { prepareResolver } from './services/resolver'
import './styles/base.css'

createApp(App).use(router).mount('#app')

// Despierta el backend en segundo plano (Render Free duerme por inactividad).
prepareResolver()
