import { createApp } from 'vue'
import App from './App.vue'
import router from './router'
import './style.css'

// SurveyJS 样式
import 'survey-core/survey-core.min.css'
import 'survey-creator-core/survey-creator-core.min.css'

const app = createApp(App)

app.use(router)

app.mount('#app')
