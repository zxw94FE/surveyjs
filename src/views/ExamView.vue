<script setup>
import { ref, onMounted, onBeforeUnmount, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { Model } from 'survey-core'
import { SurveyComponent } from 'survey-vue3-ui'
import { getExamById, submitExamResult } from '../stores/examStore'

const route = useRoute()
const router = useRouter()

const exam = ref(null)
const survey = ref(null)
const isLoading = ref(true)
const examStarted = ref(false)
const startTime = ref(null)
const currentTime = ref(0)
const timerInterval = ref(null)

const examId = computed(() => route.params.id)

onMounted(() => {
  loadExam()
})

onBeforeUnmount(() => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
  }
})

const loadExam = () => {
  const id = route.params.id
  const examData = getExamById(id)
  
  if (!examData) {
    alert('考试不存在')
    router.push('/')
    return
  }
  
  exam.value = examData
  initSurvey(examData)
  isLoading.value = false
}

const initSurvey = (examData) => {
  const surveyModel = new Model(examData.json)
  
  // 设置中文
  surveyModel.locale = 'zh-cn'
  
  // 监听考试开始（第一页完成时）
  surveyModel.onStarted.add(() => {
    examStarted.value = true
    startTime.value = Date.now()
    startTimer()
  })
  
  // 监听考试完成
  surveyModel.onComplete.add((sender) => {
    stopTimer()
    const timeSpent = Math.floor((Date.now() - startTime.value) / 1000)
    const answers = sender.data
    
    // 提交考试并计算成绩
    const result = submitExamResult(examId.value, answers, timeSpent)
    
    if (result) {
      // 跳转到结果页
      router.push(`/exam/result/${result.id}`)
    }
  })
  
  // 自定义计时器显示
  surveyModel.onTimerPanelInfoText.add((sender, options) => {
    if (sender.maxTimeToFinish > 0) {
      const timeLeft = sender.maxTimeToFinish - sender.timeSpent
      const minutes = Math.floor(timeLeft / 60)
      const seconds = timeLeft % 60
      options.text = `剩余时间: ${minutes}分${seconds.toString().padStart(2, '0')}秒`
    }
  })
  
  survey.value = surveyModel
}

const startTimer = () => {
  timerInterval.value = setInterval(() => {
    currentTime.value = Math.floor((Date.now() - startTime.value) / 1000)
  }, 1000)
}

const stopTimer = () => {
  if (timerInterval.value) {
    clearInterval(timerInterval.value)
    timerInterval.value = null
  }
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
}

const goBack = () => {
  if (examStarted.value) {
    if (confirm('考试正在进行中，确定要退出吗？退出后答案将不会保存。')) {
      stopTimer()
      router.push('/')
    }
  } else {
    router.push('/')
  }
}
</script>

<template>
  <div class="exam-container">
    <!-- 顶部工具栏 -->
    <div class="exam-toolbar">
      <div class="toolbar-left">
        <button @click="goBack" class="btn-back">
          <span class="btn-icon">←</span>
          退出考试
        </button>
      </div>
      <div class="toolbar-center">
        <h1 class="exam-title" v-if="exam">{{ exam.title }}</h1>
      </div>
      <div class="toolbar-right">
        <div class="timer" v-if="examStarted">
          <span class="timer-icon">⏱️</span>
          <span class="timer-value">{{ formatTime(currentTime) }}</span>
        </div>
      </div>
    </div>

    <!-- 加载状态 -->
    <div v-if="isLoading" class="loading-state">
      <div class="loading-spinner"></div>
      <p>正在加载考试...</p>
    </div>

    <!-- 考试内容 -->
    <div v-else class="exam-content">
      <SurveyComponent v-if="survey" :model="survey" />
    </div>
  </div>
</template>

<style scoped>
.exam-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #f5f7fa 0%, #e4e8eb 100%);
  display: flex;
  flex-direction: column;
}

.exam-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 2rem;
  background: white;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.08);
  position: sticky;
  top: 0;
  z-index: 100;
}

.toolbar-left,
.toolbar-right {
  min-width: 150px;
}

.toolbar-right {
  display: flex;
  justify-content: flex-end;
}

.toolbar-center {
  flex: 1;
  text-align: center;
}

.exam-title {
  font-size: 1.3rem;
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
  border-color: #ef4444;
  color: #ef4444;
  background: #fef2f2;
}

.btn-icon {
  font-size: 1rem;
}

.timer {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border-radius: 12px;
  font-weight: 700;
  font-size: 1.1rem;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.timer-icon {
  font-size: 1.2rem;
}

.loading-state {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 1.5rem;
}

.loading-spinner {
  width: 50px;
  height: 50px;
  border: 4px solid #e2e8f0;
  border-top-color: #667eea;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

.loading-state p {
  color: #64748b;
  font-size: 1.1rem;
}

.exam-content {
  flex: 1;
  padding: 2rem;
  max-width: 900px;
  margin: 0 auto;
  width: 100%;
}

/* SurveyJS 样式覆盖 */
.exam-content :deep(.sv-root-modern) {
  background: transparent;
}

.exam-content :deep(.sv-container-modern) {
  background: white;
  border-radius: 20px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.exam-content :deep(.sv-body) {
  padding: 2rem;
}

.exam-content :deep(.sv-page__title) {
  font-size: 1.5rem;
  font-weight: 700;
  color: #1a1a2e;
  margin-bottom: 1.5rem;
}

.exam-content :deep(.sv-question__title) {
  font-size: 1.15rem;
  font-weight: 600;
  color: #1a1a2e;
  margin-bottom: 1rem;
}

.exam-content :deep(.sv-btn) {
  padding: 0.75rem 2rem;
  border-radius: 12px;
  font-weight: 600;
  font-size: 1rem;
  transition: all 0.3s ease;
}

.exam-content :deep(.sv-btn--navigation) {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
}

.exam-content :deep(.sv-btn--navigation:hover) {
  transform: translateY(-2px);
  box-shadow: 0 6px 20px rgba(102, 126, 234, 0.4);
}

.exam-content :deep(.sv-progress) {
  height: 8px;
  border-radius: 4px;
  background: #e2e8f0;
}

.exam-content :deep(.sv-progress__bar) {
  background: linear-gradient(135deg, #667eea, #764ba2);
  border-radius: 4px;
}

.exam-content :deep(.sv-timer-panel) {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 1rem;
  border-radius: 12px;
  margin-bottom: 1.5rem;
  font-weight: 600;
  text-align: center;
}

.exam-content :deep(.sv-radio__svg) {
  border-color: #667eea;
}

.exam-content :deep(.sv-radio--checked .sv-radio__svg) {
  fill: #667eea;
}

.exam-content :deep(.sv-checkbox__svg) {
  border-color: #667eea;
}

.exam-content :deep(.sv-checkbox--checked .sv-checkbox__svg) {
  background: #667eea;
  border-color: #667eea;
}

@media (max-width: 768px) {
  .exam-toolbar {
    flex-direction: column;
    gap: 1rem;
    padding: 1rem;
  }

  .toolbar-left,
  .toolbar-right {
    width: 100%;
    justify-content: center;
  }

  .exam-content {
    padding: 1rem;
  }

  .exam-content :deep(.sv-body) {
    padding: 1rem;
  }
}
</style>
