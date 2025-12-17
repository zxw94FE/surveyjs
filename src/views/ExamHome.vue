<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getExams, 
  getTemplates, 
  deleteExam, 
  publishExam,
  createFromTemplate,
  getExamResults,
  getDifficultyLabel
} from '../stores/examStore'

const router = useRouter()
const exams = ref([])
const templates = ref([])
const results = ref([])
const activeTab = ref('exams')
const showDeleteModal = ref(false)
const examToDelete = ref(null)

onMounted(() => {
  loadData()
})

const loadData = () => {
  exams.value = getExams()
  templates.value = getTemplates()
  results.value = getExamResults()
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

const getStatusText = (status) => {
  const statusMap = {
    'draft': '草稿',
    'published': '已发布'
  }
  return statusMap[status] || status
}

const getStatusClass = (status) => {
  return `status-${status}`
}

const getDifficultyClass = (difficulty) => {
  return `difficulty-${difficulty}`
}

const editExam = (id) => {
  router.push(`/exam/creator/${id}`)
}

const startExam = (id) => {
  router.push(`/exam/${id}`)
}

const viewResult = (resultId) => {
  router.push(`/exam/result/${resultId}`)
}

const handlePublish = (id) => {
  publishExam(id)
  loadData()
}

const confirmDelete = (exam) => {
  examToDelete.value = exam
  showDeleteModal.value = true
}

const handleDelete = () => {
  if (examToDelete.value) {
    deleteExam(examToDelete.value.id)
    loadData()
    showDeleteModal.value = false
    examToDelete.value = null
  }
}

const cancelDelete = () => {
  showDeleteModal.value = false
  examToDelete.value = null
}

const useTemplate = (templateId) => {
  const newExam = createFromTemplate(templateId)
  if (newExam) {
    router.push(`/exam/creator/${newExam.id}`)
  }
}

const startTemplateExam = (templateId) => {
  router.push(`/exam/${templateId}`)
}

const createBlankExam = () => {
  router.push('/exam/creator')
}

const formatTimeSpent = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  if (mins > 0) {
    return `${mins}分${secs}秒`
  }
  return `${secs}秒`
}
</script>

<template>
  <div class="home-container">
    <!-- 欢迎区域 -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">在线考试系统</span>
        </h1>
        <p class="hero-subtitle">
          快速创建、发布和管理在线考试，支持自动评分与成绩分析
        </p>
        <div class="hero-buttons">
          <button @click="createBlankExam" class="btn-hero">
            <span class="btn-icon">✨</span>
            创建考试
          </button>
          <button @click="activeTab = 'templates'" class="btn-hero-outline">
            <span class="btn-icon">📋</span>
            使用模板
          </button>
        </div>
      </div>
      <div class="hero-decoration">
        <div class="floating-card card-1">📝</div>
        <div class="floating-card card-2">✅</div>
        <div class="floating-card card-3">🏆</div>
      </div>
    </section>

    <!-- 功能统计 -->
    <section class="stats-section">
      <div class="stat-card">
        <div class="stat-icon">📚</div>
        <div class="stat-info">
          <div class="stat-number">{{ exams.length }}</div>
          <div class="stat-label">我的考试</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📋</div>
        <div class="stat-info">
          <div class="stat-number">{{ templates.length }}</div>
          <div class="stat-label">考试模板</div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <div class="stat-number">{{ results.length }}</div>
          <div class="stat-label">考试记录</div>
        </div>
      </div>
    </section>

    <!-- 标签页切换 -->
    <div class="tabs-container">
      <button 
        @click="activeTab = 'exams'" 
        :class="['tab-btn', { active: activeTab === 'exams' }]"
      >
        <span class="tab-icon">📚</span>
        我的考试
        <span class="tab-count" v-if="exams.length">{{ exams.length }}</span>
      </button>
      <button 
        @click="activeTab = 'templates'" 
        :class="['tab-btn', { active: activeTab === 'templates' }]"
      >
        <span class="tab-icon">📋</span>
        考试模板
        <span class="tab-count" v-if="templates.length">{{ templates.length }}</span>
      </button>
      <button 
        @click="activeTab = 'results'" 
        :class="['tab-btn', { active: activeTab === 'results' }]"
      >
        <span class="tab-icon">🏆</span>
        考试记录
        <span class="tab-count" v-if="results.length">{{ results.length }}</span>
      </button>
    </div>

    <!-- 我的考试列表 -->
    <section v-if="activeTab === 'exams'" class="content-section">
      <!-- 空状态 -->
      <div v-if="exams.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>还没有创建任何考试</h3>
        <p>点击上方按钮开始创建您的第一场考试</p>
        <button @click="createBlankExam" class="btn-create-first">
          创建考试
        </button>
      </div>

      <!-- 考试卡片网格 -->
      <div v-else class="exam-grid">
        <div v-for="exam in exams" :key="exam.id" class="exam-card">
          <div class="card-header">
            <div class="card-badges">
              <span :class="['status-badge', getStatusClass(exam.status)]">
                {{ getStatusText(exam.status) }}
              </span>
              <span :class="['difficulty-badge', getDifficultyClass(exam.difficulty)]">
                {{ getDifficultyLabel(exam.difficulty) }}
              </span>
            </div>
            <div class="card-actions">
              <button @click="confirmDelete(exam)" class="action-btn danger" title="删除">
                🗑️
              </button>
            </div>
          </div>
          <div class="card-body">
            <h3 class="card-title">{{ exam.title }}</h3>
            <p class="card-description">{{ exam.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                ⏱️ {{ exam.timeLimit }}分钟
              </span>
              <span class="meta-item">
                🎯 {{ exam.passingScore }}分及格
              </span>
            </div>
            <div class="card-meta">
              <span class="meta-item">
                📅 {{ formatDate(exam.createdAt) }}
              </span>
            </div>
          </div>
          <div class="card-footer">
            <button @click="editExam(exam.id)" class="btn-card">
              ✏️ 编辑
            </button>
            <button @click="startExam(exam.id)" class="btn-card primary">
              🚀 开始考试
            </button>
            <button 
              v-if="exam.status === 'draft'" 
              @click="handlePublish(exam.id)" 
              class="btn-card success"
            >
              📢 发布
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 模板列表 -->
    <section v-if="activeTab === 'templates'" class="content-section">
      <div class="template-grid">
        <!-- 空白模板 -->
        <div class="template-card blank-template" @click="createBlankExam">
          <div class="template-icon">➕</div>
          <h3 class="template-title">空白考试</h3>
          <p class="template-description">从零开始创建您的考试</p>
        </div>

        <!-- 预设模板 -->
        <div 
          v-for="template in templates" 
          :key="template.id" 
          class="template-card"
        >
          <div class="template-header">
            <span :class="['difficulty-badge', getDifficultyClass(template.difficulty)]">
              {{ getDifficultyLabel(template.difficulty) }}
            </span>
          </div>
          <div class="template-icon">📝</div>
          <h3 class="template-title">{{ template.title }}</h3>
          <p class="template-description">{{ template.description }}</p>
          <div class="template-meta">
            <span>⏱️ {{ template.timeLimit }}分钟</span>
            <span>🎯 {{ template.passingScore }}分及格</span>
          </div>
          <div class="template-actions">
            <button @click="startTemplateExam(template.id)" class="btn-use-template primary">
              立即考试
            </button>
            <button @click="useTemplate(template.id)" class="btn-use-template">
              复制编辑
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 考试记录 -->
    <section v-if="activeTab === 'results'" class="content-section">
      <div v-if="results.length === 0" class="empty-state">
        <div class="empty-icon">📊</div>
        <h3>还没有考试记录</h3>
        <p>完成一次考试后，成绩将显示在这里</p>
      </div>

      <div v-else class="results-list">
        <div 
          v-for="result in results" 
          :key="result.id" 
          class="result-card"
          @click="viewResult(result.id)"
        >
          <div class="result-score" :class="{ passed: result.passed, failed: !result.passed }">
            <div class="score-number">{{ result.totalScore }}</div>
            <div class="score-label">分</div>
          </div>
          <div class="result-info">
            <h4 class="result-title">{{ result.examTitle }}</h4>
            <div class="result-meta">
              <span :class="['result-status', { passed: result.passed, failed: !result.passed }]">
                {{ result.passed ? '✅ 通过' : '❌ 未通过' }}
              </span>
              <span>正确率: {{ result.accuracy }}%</span>
              <span>用时: {{ formatTimeSpent(result.timeSpent) }}</span>
            </div>
            <div class="result-date">
              {{ formatDate(result.submittedAt) }}
            </div>
          </div>
          <div class="result-arrow">→</div>
        </div>
      </div>
    </section>

    <!-- 删除确认弹窗 -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
      <div class="modal-content" @click.stop>
        <div class="modal-icon">⚠️</div>
        <h3>确认删除</h3>
        <p>确定要删除考试「{{ examToDelete?.title }}」吗？此操作不可撤销。</p>
        <div class="modal-actions">
          <button @click="cancelDelete" class="btn-modal cancel">取消</button>
          <button @click="handleDelete" class="btn-modal confirm">确认删除</button>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.home-container {
  max-width: 1200px;
  margin: 0 auto;
}

/* Hero Section */
.hero-section {
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 24px;
  padding: 3rem;
  margin-bottom: 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.1);
  position: relative;
  overflow: hidden;
}

.hero-content {
  flex: 1;
  z-index: 1;
}

.hero-title {
  font-size: 3rem;
  margin-bottom: 1rem;
  font-weight: 800;
}

.gradient-text {
  background: linear-gradient(135deg, #667eea, #764ba2, #f093fb);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.hero-subtitle {
  font-size: 1.25rem;
  color: #64748b;
  margin-bottom: 2rem;
}

.hero-buttons {
  display: flex;
  gap: 1rem;
}

.btn-hero {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 16px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

.btn-hero:hover {
  transform: translateY(-3px);
  box-shadow: 0 15px 40px rgba(102, 126, 234, 0.5);
}

.btn-hero-outline {
  display: inline-flex;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem 2rem;
  background: white;
  color: #667eea;
  border: 2px solid #667eea;
  border-radius: 16px;
  font-size: 1.1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-hero-outline:hover {
  background: rgba(102, 126, 234, 0.1);
  transform: translateY(-3px);
}

.hero-decoration {
  position: relative;
  width: 200px;
  height: 200px;
}

.floating-card {
  position: absolute;
  font-size: 2.5rem;
  background: white;
  padding: 1rem;
  border-radius: 16px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  animation: float 3s ease-in-out infinite;
}

.card-1 {
  top: 10px;
  left: 20px;
  animation-delay: 0s;
}

.card-2 {
  top: 80px;
  right: 0;
  animation-delay: 0.5s;
}

.card-3 {
  bottom: 10px;
  left: 60px;
  animation-delay: 1s;
}

@keyframes float {
  0%, 100% { transform: translateY(0); }
  50% { transform: translateY(-15px); }
}

/* Stats Section */
.stats-section {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.stat-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  transition: transform 0.3s ease;
}

.stat-card:hover {
  transform: translateY(-5px);
}

.stat-icon {
  font-size: 2.5rem;
}

.stat-info {
  flex: 1;
}

.stat-number {
  font-size: 2rem;
  font-weight: 800;
  color: #1a1a2e;
}

.stat-label {
  color: #64748b;
  font-size: 0.9rem;
}

/* Tabs */
.tabs-container {
  display: flex;
  gap: 1rem;
  margin-bottom: 2rem;
}

.tab-btn {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  background: rgba(255, 255, 255, 0.8);
  border: 2px solid transparent;
  border-radius: 16px;
  font-size: 1rem;
  font-weight: 600;
  color: #64748b;
  cursor: pointer;
  transition: all 0.3s ease;
}

.tab-btn:hover {
  background: white;
  border-color: rgba(102, 126, 234, 0.3);
}

.tab-btn.active {
  background: white;
  border-color: #667eea;
  color: #667eea;
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.2);
}

.tab-icon {
  font-size: 1.2rem;
}

.tab-count {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  padding: 0.25rem 0.75rem;
  border-radius: 20px;
  font-size: 0.85rem;
}

/* Content Section */
.content-section {
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

/* Empty State */
.empty-state {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 24px;
  padding: 4rem 2rem;
  text-align: center;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.empty-icon {
  font-size: 5rem;
  margin-bottom: 1.5rem;
}

.empty-state h3 {
  font-size: 1.5rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.empty-state p {
  color: #64748b;
  margin-bottom: 2rem;
}

.btn-create-first {
  padding: 1rem 2rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-create-first:hover {
  transform: scale(1.05);
  box-shadow: 0 10px 30px rgba(102, 126, 234, 0.4);
}

/* Exam Grid */
.exam-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.exam-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.exam-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 1.5rem;
  background: linear-gradient(135deg, rgba(102, 126, 234, 0.1), rgba(118, 75, 162, 0.1));
}

.card-badges {
  display: flex;
  gap: 0.5rem;
}

.status-badge {
  padding: 0.35rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.status-draft {
  background: #fef3c7;
  color: #92400e;
}

.status-published {
  background: #d1fae5;
  color: #065f46;
}

.difficulty-badge {
  padding: 0.35rem 1rem;
  border-radius: 20px;
  font-size: 0.85rem;
  font-weight: 600;
}

.difficulty-easy {
  background: #d1fae5;
  color: #065f46;
}

.difficulty-medium {
  background: #fef3c7;
  color: #92400e;
}

.difficulty-hard {
  background: #fee2e2;
  color: #991b1b;
}

.card-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  width: 36px;
  height: 36px;
  border: none;
  border-radius: 10px;
  background: rgba(255, 255, 255, 0.8);
  cursor: pointer;
  font-size: 1rem;
  transition: all 0.2s ease;
}

.action-btn:hover {
  background: white;
  transform: scale(1.1);
}

.action-btn.danger:hover {
  background: #fee2e2;
}

.card-body {
  padding: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.card-description {
  color: #64748b;
  font-size: 0.95rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.card-meta {
  display: flex;
  gap: 1rem;
  margin-bottom: 0.5rem;
}

.meta-item {
  font-size: 0.85rem;
  color: #94a3b8;
}

.card-footer {
  display: flex;
  gap: 0.5rem;
  padding: 1rem 1.5rem;
  background: #f8fafc;
  flex-wrap: wrap;
}

.btn-card {
  flex: 1;
  min-width: fit-content;
  padding: 0.75rem 1rem;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background: white;
  color: #64748b;
}

.btn-card:hover {
  border-color: #667eea;
  color: #667eea;
}

.btn-card.primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
}

.btn-card.primary:hover {
  transform: scale(1.02);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.btn-card.success {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
  border: none;
}

.btn-card.success:hover {
  box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

/* Template Grid */
.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.template-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 2rem;
  text-align: center;
  transition: all 0.3s ease;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
  position: relative;
}

.template-card:hover {
  transform: translateY(-5px);
  border-color: #667eea;
  box-shadow: 0 20px 50px rgba(102, 126, 234, 0.2);
}

.template-header {
  position: absolute;
  top: 1rem;
  right: 1rem;
}

.blank-template {
  border: 2px dashed #cbd5e1;
  background: rgba(255, 255, 255, 0.7);
  cursor: pointer;
}

.blank-template:hover {
  border-color: #667eea;
  border-style: solid;
  background: white;
}

.template-icon {
  font-size: 3rem;
  margin-bottom: 1rem;
}

.template-title {
  font-size: 1.25rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.template-description {
  color: #64748b;
  font-size: 0.95rem;
  margin-bottom: 1rem;
  line-height: 1.5;
}

.template-meta {
  display: flex;
  justify-content: center;
  gap: 1.5rem;
  margin-bottom: 1.5rem;
  color: #94a3b8;
  font-size: 0.9rem;
}

.template-actions {
  display: flex;
  gap: 0.75rem;
}

.btn-use-template {
  flex: 1;
  padding: 0.75rem 1rem;
  background: white;
  color: #667eea;
  border: 2px solid #e2e8f0;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-use-template:hover {
  border-color: #667eea;
}

.btn-use-template.primary {
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
}

.btn-use-template.primary:hover {
  transform: scale(1.02);
}

/* Results List */
.results-list {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.result-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 16px;
  padding: 1.5rem;
  display: flex;
  align-items: center;
  gap: 1.5rem;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.08);
  cursor: pointer;
  transition: all 0.3s ease;
}

.result-card:hover {
  transform: translateX(10px);
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.12);
}

.result-score {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.result-score.passed {
  background: linear-gradient(135deg, #10b981, #059669);
  color: white;
}

.result-score.failed {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.score-number {
  font-size: 1.5rem;
  font-weight: 800;
  line-height: 1;
}

.score-label {
  font-size: 0.75rem;
  opacity: 0.9;
}

.result-info {
  flex: 1;
}

.result-title {
  font-size: 1.1rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
  font-weight: 700;
}

.result-meta {
  display: flex;
  gap: 1.5rem;
  margin-bottom: 0.5rem;
  font-size: 0.9rem;
  color: #64748b;
}

.result-status {
  font-weight: 600;
}

.result-status.passed {
  color: #10b981;
}

.result-status.failed {
  color: #ef4444;
}

.result-date {
  font-size: 0.85rem;
  color: #94a3b8;
}

.result-arrow {
  font-size: 1.5rem;
  color: #cbd5e1;
  transition: all 0.3s ease;
}

.result-card:hover .result-arrow {
  color: #667eea;
  transform: translateX(5px);
}

/* Modal */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  backdrop-filter: blur(5px);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  animation: fadeIn 0.2s ease;
}

.modal-content {
  background: white;
  border-radius: 24px;
  padding: 2.5rem;
  max-width: 420px;
  width: 90%;
  text-align: center;
  box-shadow: 0 25px 60px rgba(0, 0, 0, 0.2);
}

.modal-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.modal-content h3 {
  font-size: 1.5rem;
  color: #1a1a2e;
  margin-bottom: 0.5rem;
}

.modal-content p {
  color: #64748b;
  margin-bottom: 2rem;
  line-height: 1.5;
}

.modal-actions {
  display: flex;
  gap: 1rem;
}

.btn-modal {
  flex: 1;
  padding: 1rem;
  border: none;
  border-radius: 12px;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-modal.cancel {
  background: #f1f5f9;
  color: #64748b;
}

.btn-modal.cancel:hover {
  background: #e2e8f0;
}

.btn-modal.confirm {
  background: linear-gradient(135deg, #ef4444, #dc2626);
  color: white;
}

.btn-modal.confirm:hover {
  transform: scale(1.02);
  box-shadow: 0 5px 15px rgba(239, 68, 68, 0.3);
}

@media (max-width: 768px) {
  .hero-section {
    flex-direction: column;
    text-align: center;
    padding: 2rem;
  }

  .hero-title {
    font-size: 2rem;
  }

  .hero-buttons {
    flex-direction: column;
    width: 100%;
  }

  .hero-decoration {
    display: none;
  }

  .stats-section {
    grid-template-columns: 1fr;
  }

  .tabs-container {
    flex-direction: column;
  }

  .exam-grid,
  .template-grid {
    grid-template-columns: 1fr;
  }

  .card-footer {
    flex-direction: column;
  }

  .result-card {
    flex-direction: column;
    text-align: center;
  }

  .result-meta {
    flex-direction: column;
    gap: 0.5rem;
  }
}
</style>
