<script setup>
import { ref, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SurveyComponent } from 'survey-vue3-ui'
import { Model } from 'survey-core'
import { getSurveyById, submitResult } from '../stores/surveyStore'

const route = useRoute()
const router = useRouter()
const surveyModel = ref(null)
const isCompleted = ref(false)
const isLoading = ref(true)
const notFound = ref(false)

onMounted(() => {
  loadSurvey()
})

const loadSurvey = () => {
  const id = route.params.id
  const surveyData = getSurveyById(id)
  
  if (surveyData) {
    const model = new Model(surveyData.json)
    model.locale = 'zh-cn'
    model.onComplete.add((sender) => {
      submitResult(id, sender.data)
      isCompleted.value = true
    })
    surveyModel.value = model
    isLoading.value = false
  } else {
    notFound.value = true
    isLoading.value = false
  }
}

const goHome = () => router.push('/')
const restartSurvey = () => {
  isCompleted.value = false
  loadSurvey()
}
</script>

<template>
  <div class="survey-page">
    <div v-if="isLoading" class="loading-container">
      <div class="loading-spinner"></div>
      <p>加载问卷中...</p>
    </div>

    <div v-else-if="notFound" class="not-found-container">
      <div class="not-found-icon">🔍</div>
      <h2>问卷未找到</h2>
      <p>您访问的问卷可能已被删除或链接无效</p>
      <button @click="goHome" class="btn-home">返回首页</button>
    </div>

    <div v-else-if="isCompleted" class="completion-container">
      <div class="completion-card">
        <div class="completion-icon">🎉</div>
        <h2>感谢您的参与！</h2>
        <p>您的回答已成功提交</p>
        <div class="completion-actions">
          <button @click="restartSurvey" class="btn-restart">🔄 重新填写</button>
          <button @click="goHome" class="btn-home">🏠 返回首页</button>
        </div>
      </div>
    </div>

    <div v-else class="survey-container">
      <div class="survey-header">
        <button @click="goHome" class="btn-back-home">← 返回</button>
      </div>
      <div class="survey-wrapper">
        <SurveyComponent v-if="surveyModel" :model="surveyModel" />
      </div>
    </div>
  </div>
</template>

<style scoped>
.survey-page { min-height: 100vh; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 2rem; }
.loading-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; color: white; }
.loading-spinner { width: 50px; height: 50px; border: 4px solid rgba(255,255,255,0.3); border-top-color: white; border-radius: 50%; animation: spin 1s linear infinite; margin-bottom: 1rem; }
@keyframes spin { to { transform: rotate(360deg); } }
.not-found-container, .completion-container { display: flex; flex-direction: column; align-items: center; justify-content: center; min-height: 60vh; }
.not-found-container, .completion-card { background: rgba(255,255,255,0.95); border-radius: 24px; max-width: 500px; margin: 0 auto; padding: 3rem; text-align: center; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
.not-found-icon, .completion-icon { font-size: 5rem; margin-bottom: 1rem; }
.completion-actions { display: flex; gap: 1rem; justify-content: center; flex-wrap: wrap; margin-top: 2rem; }
.survey-container { max-width: 900px; margin: 0 auto; }
.survey-header { margin-bottom: 1rem; }
.btn-back-home { padding: 0.75rem 1.5rem; background: rgba(255,255,255,0.2); backdrop-filter: blur(10px); border: 1px solid rgba(255,255,255,0.3); border-radius: 12px; color: white; font-weight: 600; cursor: pointer; transition: all 0.2s; }
.btn-back-home:hover { background: rgba(255,255,255,0.3); }
.survey-wrapper { background: rgba(255,255,255,0.98); border-radius: 20px; overflow: hidden; box-shadow: 0 20px 60px rgba(0,0,0,0.2); }
.btn-home { padding: 1rem 2rem; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 12px; font-weight: 600; cursor: pointer; }
.btn-restart { padding: 1rem 2rem; background: white; color: #667eea; border: 2px solid #e2e8f0; border-radius: 12px; font-weight: 600; cursor: pointer; }
</style>
