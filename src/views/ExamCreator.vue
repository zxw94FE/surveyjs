<script setup>
import { ref, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { SurveyCreatorComponent } from 'survey-creator-vue'
import { SurveyCreatorModel } from 'survey-creator-core'
import { Serializer } from 'survey-core'
import { 
  getExamById, 
  createExam, 
  updateExam 
} from '../stores/examStore'

const route = useRoute()
const router = useRouter()

const creator = ref(null)
const examId = ref(null)
const isSaving = ref(false)
const showSaveSuccess = ref(false)
const examSettings = ref({
  timeLimit: 60,
  passingScore: 60,
  difficulty: 'medium'
})

const creatorOptions = {
  showLogicTab: true,
  showTranslationTab: false,
  isAutoSave: true,
  showJSONEditorTab: true,
  questionTypes: [
    'radiogroup',
    'checkbox',
    'boolean',
    'text',
    'comment',
    'dropdown',
    'ranking',
    'matrix',
    'matrixdropdown',
    'imagepicker'
  ]
}

onMounted(() => {
  initCreator()
})

watch(() => route.params.id, () => {
  initCreator()
})

const initCreator = () => {
  examId.value = route.params.id || null
  
  // 配置 correctAnswer 属性在属性面板中可见
  // 这对于考试/测验场景非常重要
  const questionTypes = [
    'radiogroup', 'checkbox', 'boolean', 'text', 'comment', 
    'dropdown', 'ranking', 'matrix', 'matrixdropdown', 'imagepicker',
    'rating', 'expression'
  ]
  
  questionTypes.forEach(questionType => {
    const correctAnswerProp = Serializer.findProperty(questionType, 'correctAnswer')
    if (correctAnswerProp) {
      correctAnswerProp.visible = true
      correctAnswerProp.category = 'general'
    }
    
    // 添加自定义的 score（分值）属性
    // 检查是否已存在，避免重复添加
    if (!Serializer.findProperty(questionType, 'score')) {
      Serializer.addProperty(questionType, {
        name: 'score:number',
        displayName: '题目分值',
        category: 'general',
        default: 1,
        visibleIndex: 3
      })
    }
  })
  
  const creatorModel = new SurveyCreatorModel(creatorOptions)
  
  // 设置中文本地化
  creatorModel.locale = 'zh-cn'
  
  // 如果是编辑现有考试
  if (examId.value) {
    const exam = getExamById(examId.value)
    if (exam) {
      creatorModel.JSON = exam.json
      examSettings.value = {
        timeLimit: exam.timeLimit || 60,
        passingScore: exam.passingScore || 60,
        difficulty: exam.difficulty || 'medium'
      }
    }
  } else {
    // 新建考试的默认配置
    creatorModel.JSON = {
      title: '新建考试',
      description: '请在此输入考试说明',
      showProgressBar: 'top',
      progressBarType: 'questions',
      showTimerPanel: 'top',
      maxTimeToFinish: 3600,
      showTimerPanelMode: 'all',
      firstPageIsStarted: true,
      startSurveyText: '开始考试',
      completeText: '提交考试',
      pageNextText: '下一题',
      pagePrevText: '上一题',
      showQuestionNumbers: 'on',
      pages: [
        {
          name: 'startPage',
          elements: [
            {
              type: 'html',
              name: 'intro',
              html: '<div style="text-align: center; padding: 40px;"><h2>考试说明</h2><p>请在考试设置中修改说明内容</p></div>'
            }
          ]
        },
        {
          name: 'page1',
          elements: []
        }
      ]
    }
  }
  
  // 自动保存回调
  creatorModel.saveSurveyFunc = (saveNo, callback) => {
    saveExam(creatorModel.JSON, () => {
      callback(saveNo, true)
    })
  }
  
  creator.value = creatorModel
}

const saveExam = (json, callback) => {
  isSaving.value = true
  
  // 更新 JSON 中的时间限制
  json.maxTimeToFinish = examSettings.value.timeLimit * 60
  
  setTimeout(() => {
    if (examId.value) {
      // 更新现有考试
      updateExam(examId.value, {
        title: json.title || '未命名考试',
        description: json.description || '',
        timeLimit: examSettings.value.timeLimit,
        passingScore: examSettings.value.passingScore,
        difficulty: examSettings.value.difficulty,
        json: json
      })
    } else {
      // 创建新考试
      const newExam = createExam({
        title: json.title || '未命名考试',
        description: json.description || '',
        timeLimit: examSettings.value.timeLimit,
        passingScore: examSettings.value.passingScore,
        difficulty: examSettings.value.difficulty,
        json: json
      })
      examId.value = newExam.id
      router.replace(`/exam/creator/${newExam.id}`)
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

const previewExam = () => {
  if (examId.value) {
    window.open(`/exam/${examId.value}`, '_blank')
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
          返回
        </button>
      </div>
      <div class="toolbar-center">
        <h1 class="toolbar-title">
          {{ examId ? '编辑考试' : '创建考试' }}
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
          v-if="examId" 
          @click="previewExam" 
          class="btn-preview"
        >
          <span class="btn-icon">👁️</span>
          预览
        </button>
      </div>
    </div>

    <!-- 考试设置面板 -->
    <div class="settings-panel">
      <div class="setting-item">
        <label>考试时长（分钟）</label>
        <input 
          type="number" 
          v-model.number="examSettings.timeLimit" 
          min="1" 
          max="300"
          class="setting-input"
        />
      </div>
      <div class="setting-item">
        <label>及格分数</label>
        <input 
          type="number" 
          v-model.number="examSettings.passingScore" 
          min="0" 
          max="100"
          class="setting-input"
        />
      </div>
      <div class="setting-item">
        <label>难度</label>
        <select v-model="examSettings.difficulty" class="setting-select">
          <option value="easy">简单</option>
          <option value="medium">中等</option>
          <option value="hard">困难</option>
        </select>
      </div>
      <div class="setting-tip">
        💡 提示：选中问题后，在右侧属性面板的 <code>General</code> 类别中设置 <code>Correct answer</code>（正确答案）和 <code>题目分值</code>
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

/* Settings Panel */
.settings-panel {
  display: flex;
  align-items: center;
  gap: 2rem;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
  border-bottom: 1px solid #e2e8f0;
  flex-wrap: wrap;
}

.setting-item {
  display: flex;
  align-items: center;
  gap: 0.75rem;
}

.setting-item label {
  font-size: 0.9rem;
  font-weight: 600;
  color: #475569;
  white-space: nowrap;
}

.setting-input {
  width: 80px;
  padding: 0.5rem 0.75rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1a1a2e;
  transition: border-color 0.2s ease;
}

.setting-input:focus {
  outline: none;
  border-color: #667eea;
}

.setting-select {
  padding: 0.5rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 8px;
  font-size: 0.9rem;
  font-weight: 600;
  color: #1a1a2e;
  background: white;
  cursor: pointer;
  transition: border-color 0.2s ease;
}

.setting-select:focus {
  outline: none;
  border-color: #667eea;
}

.setting-tip {
  flex: 1;
  text-align: right;
  font-size: 0.85rem;
  color: #64748b;
}

.setting-tip code {
  background: rgba(102, 126, 234, 0.2);
  padding: 0.2rem 0.5rem;
  border-radius: 4px;
  font-family: monospace;
  color: #667eea;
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

  .settings-panel {
    flex-direction: column;
    align-items: flex-start;
    gap: 1rem;
  }

  .setting-tip {
    text-align: left;
  }
}
</style>
