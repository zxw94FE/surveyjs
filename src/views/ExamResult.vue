<script setup>
import { ref, onMounted, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getResultById, formatDuration } from '../stores/examStore'

const route = useRoute()
const router = useRouter()

const result = ref(null)
const showAnswers = ref(false)

onMounted(() => {
  loadResult()
})

const loadResult = () => {
  const id = route.params.id
  const resultData = getResultById(id)
  
  if (!resultData) {
    alert('未找到考试记录')
    router.push('/')
    return
  }
  
  result.value = resultData
}

const scorePercentage = computed(() => {
  if (!result.value) return 0
  const maxScore = result.value.questionResults.reduce((sum, q) => sum + q.maxScore, 0)
  return Math.round((result.value.totalScore / maxScore) * 100)
})

const formatAnswer = (answer) => {
  if (answer === undefined || answer === null) return '未作答'
  if (Array.isArray(answer)) {
    return answer.join(', ')
  }
  if (typeof answer === 'boolean') {
    return answer ? '正确' : '错误'
  }
  return String(answer)
}

const goBack = () => {
  router.push('/')
}

const retakeExam = () => {
  if (result.value) {
    router.push(`/exam/${result.value.examId}`)
  }
}

const formatDate = (dateString) => {
  const date = new Date(dateString)
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

const formatTime = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  if (mins > 0) {
    return `${mins}分${secs}秒`
  }
  return `${secs}秒`
}
</script>

<template>
  <div class="result-container" v-if="result">
    <!-- 顶部工具栏 -->
    <div class="result-toolbar">
      <button @click="goBack" class="btn-back">
        <span class="btn-icon">←</span>
        返回首页
      </button>
    </div>

    <!-- 成绩卡片 -->
    <div class="score-card" :class="{ passed: result.passed, failed: !result.passed }">
      <div class="score-header">
        <div class="score-badge" :class="{ passed: result.passed, failed: !result.passed }">
          {{ result.passed ? '🎉 恭喜通过' : '😔 未通过' }}
        </div>
      </div>
      
      <div class="score-main">
        <div class="score-circle">
          <svg viewBox="0 0 100 100">
            <circle 
              class="score-bg" 
              cx="50" cy="50" r="45"
              fill="none" 
              stroke="#e2e8f0" 
              stroke-width="8"
            />
            <circle 
              class="score-progress" 
              cx="50" cy="50" r="45"
              fill="none" 
              :stroke="result.passed ? '#10b981' : '#ef4444'" 
              stroke-width="8"
              stroke-linecap="round"
              :stroke-dasharray="`${scorePercentage * 2.83} 283`"
              transform="rotate(-90 50 50)"
            />
          </svg>
          <div class="score-value">
            <span class="score-number">{{ result.totalScore }}</span>
            <span class="score-unit">分</span>
          </div>
        </div>
      </div>

      <div class="score-details">
        <div class="detail-item">
          <div class="detail-label">考试名称</div>
          <div class="detail-value">{{ result.examTitle }}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">正确率</div>
          <div class="detail-value">
            <span class="highlight">{{ result.accuracy }}%</span>
            ({{ result.correctCount }}/{{ result.totalQuestions }})
          </div>
        </div>
        <div class="detail-item">
          <div class="detail-label">及格分数</div>
          <div class="detail-value">{{ result.passingScore }}分</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">用时</div>
          <div class="detail-value">{{ formatTime(result.timeSpent) }}</div>
        </div>
        <div class="detail-item">
          <div class="detail-label">提交时间</div>
          <div class="detail-value">{{ formatDate(result.submittedAt) }}</div>
        </div>
      </div>

      <div class="score-actions">
        <button @click="retakeExam" class="btn-retake">
          🔄 重新考试
        </button>
        <button @click="showAnswers = !showAnswers" class="btn-toggle-answers">
          {{ showAnswers ? '📕 收起答案' : '📖 查看答案' }}
        </button>
      </div>
    </div>

    <!-- 答案详情 -->
    <div v-if="showAnswers" class="answers-section">
      <h2 class="answers-title">📋 答题详情</h2>
      
      <div class="answers-list">
        <div 
          v-for="(question, index) in result.questionResults" 
          :key="question.name"
          class="answer-card"
          :class="{ correct: question.isCorrect, wrong: !question.isCorrect }"
        >
          <div class="answer-header">
            <span class="question-number">第 {{ index + 1 }} 题</span>
            <span class="answer-status" :class="{ correct: question.isCorrect, wrong: !question.isCorrect }">
              {{ question.isCorrect ? '✓ 正确' : '✗ 错误' }}
              <span class="score-text">{{ question.score }}/{{ question.maxScore }}分</span>
            </span>
          </div>
          
          <div class="question-title">{{ question.title }}</div>
          
          <div class="answer-comparison">
            <div class="answer-item your-answer">
              <div class="answer-label">你的答案</div>
              <div class="answer-value" :class="{ wrong: !question.isCorrect }">
                {{ formatAnswer(question.userAnswer) }}
              </div>
            </div>
            <div class="answer-item correct-answer" v-if="!question.isCorrect">
              <div class="answer-label">正确答案</div>
              <div class="answer-value correct">
                {{ formatAnswer(question.correctAnswer) }}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.result-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 2rem;
  min-height: 100vh;
}

.result-toolbar {
  margin-bottom: 2rem;
}

.btn-back {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.5rem;
  background: white;
  border: 2px solid #e2e8f0;
  border-radius: 12px;
  font-size: 1rem;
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

.btn-icon {
  font-size: 1.1rem;
}

/* Score Card */
.score-card {
  background: white;
  border-radius: 24px;
  padding: 3rem;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  text-align: center;
}

.score-header {
  margin-bottom: 2rem;
}

.score-badge {
  display: inline-block;
  padding: 0.75rem 2rem;
  border-radius: 30px;
  font-size: 1.25rem;
  font-weight: 700;
}

.score-badge.passed {
  background: linear-gradient(135deg, #d1fae5, #a7f3d0);
  color: #065f46;
}

.score-badge.failed {
  background: linear-gradient(135deg, #fee2e2, #fecaca);
  color: #991b1b;
}

.score-main {
  margin-bottom: 2rem;
}

.score-circle {
  position: relative;
  width: 180px;
  height: 180px;
  margin: 0 auto;
}

.score-circle svg {
  width: 100%;
  height: 100%;
}

.score-progress {
  transition: stroke-dasharray 1s ease;
}

.score-value {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  text-align: center;
}

.score-number {
  display: block;
  font-size: 3rem;
  font-weight: 800;
  color: #1a1a2e;
  line-height: 1;
}

.score-unit {
  font-size: 1.25rem;
  color: #64748b;
}

.score-details {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
  text-align: left;
  padding: 2rem;
  background: #f8fafc;
  border-radius: 16px;
}

.detail-item {
  padding: 0.5rem 0;
}

.detail-label {
  font-size: 0.9rem;
  color: #94a3b8;
  margin-bottom: 0.25rem;
}

.detail-value {
  font-size: 1.1rem;
  font-weight: 600;
  color: #1a1a2e;
}

.detail-value .highlight {
  color: #667eea;
}

.score-actions {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn-retake,
.btn-toggle-answers {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 2rem;
  border-radius: 14px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-retake {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  box-shadow: 0 4px 20px rgba(102, 126, 234, 0.3);
}

.btn-retake:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(102, 126, 234, 0.4);
}

.btn-toggle-answers {
  background: white;
  color: #667eea;
  border: 2px solid #e2e8f0;
}

.btn-toggle-answers:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

/* Answers Section */
.answers-section {
  margin-top: 2rem;
  animation: slideDown 0.3s ease;
}

@keyframes slideDown {
  from {
    opacity: 0;
    transform: translateY(-20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.answers-title {
  font-size: 1.5rem;
  font-weight: 700;
  color: white;
  margin-bottom: 1.5rem;
}

.answers-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.answer-card {
  background: white;
  border-radius: 16px;
  padding: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  border-left: 4px solid;
  transition: transform 0.2s ease;
}

.answer-card:hover {
  transform: translateX(5px);
}

.answer-card.correct {
  border-left-color: #10b981;
}

.answer-card.wrong {
  border-left-color: #ef4444;
}

.answer-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.question-number {
  font-size: 0.9rem;
  font-weight: 600;
  color: #64748b;
  background: #f1f5f9;
  padding: 0.35rem 1rem;
  border-radius: 20px;
}

.answer-status {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  font-weight: 600;
  font-size: 0.95rem;
}

.answer-status.correct {
  color: #10b981;
}

.answer-status.wrong {
  color: #ef4444;
}

.score-text {
  color: #64748b;
  font-weight: 500;
}

.question-title {
  font-size: 1.1rem;
  color: #1a1a2e;
  margin-bottom: 1rem;
  line-height: 1.6;
  white-space: pre-wrap;
}

.answer-comparison {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 1rem;
}

.answer-item {
  padding: 1rem;
  border-radius: 12px;
  background: #f8fafc;
}

.answer-label {
  font-size: 0.85rem;
  color: #94a3b8;
  margin-bottom: 0.5rem;
}

.answer-value {
  font-size: 1rem;
  font-weight: 600;
  color: #1a1a2e;
}

.answer-value.wrong {
  color: #ef4444;
}

.answer-value.correct {
  color: #10b981;
}

@media (max-width: 768px) {
  .result-container {
    padding: 1rem;
  }

  .score-card {
    padding: 2rem 1.5rem;
  }

  .score-circle {
    width: 150px;
    height: 150px;
  }

  .score-number {
    font-size: 2.5rem;
  }

  .score-details {
    grid-template-columns: 1fr;
    padding: 1.5rem;
  }

  .score-actions {
    flex-direction: column;
  }

  .answer-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.75rem;
  }
}
</style>
