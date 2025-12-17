<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SurveyCreatorComponent } from 'survey-creator-vue'
import { SurveyCreatorModel } from 'survey-creator-core'
import { 
  getSurveyById, 
  createSurvey, 
  updateSurvey 
} from '../stores/surveyStore'

const route = useRoute()
const router = useRouter()

const creator = ref(null)
const surveyId = ref(null)
const isSaving = ref(false)
const showSaveSuccess = ref(false)

const creatorOptions = {
  showLogicTab: true,
  showTranslationTab: true,
  isAutoSave: true,
  showJSONEditorTab: true
}

onMounted(() => {
  initCreator()
})

watch(() => route.params.id, () => {
  initCreator()
})

const initCreator = () => {
  surveyId.value = route.params.id || null
  
  const creatorModel = new SurveyCreatorModel(creatorOptions)
  
  // 设置中文本地化
  creatorModel.locale = 'zh-cn'
  
  // 如果是编辑现有问卷
  if (surveyId.value) {
    const survey = getSurveyById(surveyId.value)
    if (survey) {
      creatorModel.JSON = survey.json
    }
  }
  
  // 自动保存回调
  creatorModel.saveSurveyFunc = (saveNo, callback) => {
    saveSurvey(creatorModel.JSON, () => {
      callback(saveNo, true)
    })
  }
  
  creator.value = creatorModel
}

const saveSurvey = (json, callback) => {
  isSaving.value = true
  
  setTimeout(() => {
    if (surveyId.value) {
      // 更新现有问卷
      updateSurvey(surveyId.value, {
        title: json.title || '未命名问卷',
        description: json.description || '',
        json: json
      })
    } else {
      // 创建新问卷
      const newSurvey = createSurvey({
        title: json.title || '未命名问卷',
        description: json.description || '',
        json: json
      })
      surveyId.value = newSurvey.id
      // 更新 URL
      router.replace(`/creator/${newSurvey.id}`)
    }
    
    isSaving.value = false
    showSaveSuccess.value = true
    setTimeout(() => {
      showSaveSuccess.value = false
    }, 2000)
    
    if (callback) callback()
  }, 300)
}

const goBack = () => {
  router.push('/')
}

const previewSurvey = () => {
  if (surveyId.value) {
    window.open(`/survey/${surveyId.value}`, '_blank')
  }
}
</script>

<template>
  <div class="creator-container">
    <!-- 顶部工具栏 -->
    <div class="creator-toolbar">
      <div class="toolbar-left">
        <button @click="goBack" class="btn-back">
          <span class="btn-icon">←</span>
          返回首页
        </button>
      </div>
      <div class="toolbar-center">
        <h1 class="toolbar-title">
          {{ surveyId ? '编辑问卷' : '创建新问卷' }}
        </h1>
      </div>
      <div class="toolbar-right">
        <div class="save-status" v-if="isSaving">
          <span class="saving-spinner"></span>
          保存中...
        </div>
        <div class="save-status success" v-else-if="showSaveSuccess">
          ✓ 已保存
        </div>
        <button 
          v-if="surveyId" 
          @click="previewSurvey" 
          class="btn-preview"
        >
          <span class="btn-icon">👁️</span>
          预览
        </button>
      </div>
    </div>
    
    <!-- Survey Creator 组件 -->
    <div class="creator-wrapper">
      <SurveyCreatorComponent v-if="creator" :model="creator" />
    </div>
  </div>
</template>

<style scoped>
.creator-container {
  display: flex;
  flex-direction: column;
  height: 100vh;
  background: #f8fafc;
}

.creator-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0.75rem 1.5rem;
  background: white;
  border-bottom: 1px solid #e2e8f0;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  z-index: 10;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 1rem;
  min-width: 200px;
}

.toolbar-right {
  justify-content: flex-end;
}

.toolbar-center {
  flex: 1;
  text-align: center;
}

.toolbar-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #1a1a2e;
  margin: 0;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.25rem;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-back:hover {
  border-color: #667eea;
  color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.btn-preview {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.6rem 1.25rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  border: none;
  border-radius: 10px;
  font-size: 0.95rem;
  font-weight: 600;
  color: white;
  cursor: pointer;
  transition: all 0.2s ease;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.btn-preview:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.btn-icon {
  font-size: 1rem;
}

.save-status {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.5rem 1rem;
  background: #f1f5f9;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #64748b;
}

.save-status.success {
  background: #d1fae5;
  color: #065f46;
}

.saving-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.creator-wrapper {
  flex: 1;
  overflow: hidden;
}

.creator-wrapper :deep(.svc-creator) {
  height: 100%;
}

.creator-wrapper :deep(.svc-creator__area) {
  height: 100%;
}

@media (max-width: 768px) {
  .creator-toolbar {
    flex-direction: column;
    gap: 0.75rem;
    padding: 1rem;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
    justify-content: center;
  }
}
</style>
