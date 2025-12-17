<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { 
  getSurveys, 
  getTemplates, 
  deleteSurvey, 
  publishSurvey,
  createFromTemplate 
} from '../stores/surveyStore'

const router = useRouter()
const surveys = ref([])
const templates = ref([])
const activeTab = ref('surveys')
const showDeleteModal = ref(false)
const surveyToDelete = ref(null)

onMounted(() => {
  loadData()
})

const loadData = () => {
  surveys.value = getSurveys()
  templates.value = getTemplates()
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

const editSurvey = (id) => {
  router.push(`/creator/${id}`)
}

const previewSurvey = (id) => {
  router.push(`/survey/${id}`)
}

const viewResults = (id) => {
  router.push(`/results/${id}`)
}

const handlePublish = (id) => {
  publishSurvey(id)
  loadData()
}

const confirmDelete = (survey) => {
  surveyToDelete.value = survey
  showDeleteModal.value = true
}

const handleDelete = () => {
  if (surveyToDelete.value) {
    deleteSurvey(surveyToDelete.value.id)
    loadData()
    showDeleteModal.value = false
    surveyToDelete.value = null
  }
}

const cancelDelete = () => {
  showDeleteModal.value = false
  surveyToDelete.value = null
}

const copyShareLink = (id) => {
  const link = `${window.location.origin}/survey/${id}`
  navigator.clipboard.writeText(link)
  alert('链接已复制到剪贴板！')
}

const useTemplate = (templateId) => {
  const newSurvey = createFromTemplate(templateId)
  if (newSurvey) {
    router.push(`/creator/${newSurvey.id}`)
  }
}

const createBlankSurvey = () => {
  router.push('/creator')
}
</script>

<template>
  <div class="home-container">
    <!-- 欢迎区域 -->
    <section class="hero-section">
      <div class="hero-content">
        <h1 class="hero-title">
          <span class="gradient-text">问卷调查系统</span>
        </h1>
        <p class="hero-subtitle">
          轻松创建、分发和分析专业问卷调查
        </p>
        <button @click="createBlankSurvey" class="btn-hero">
          <span class="btn-icon">✨</span>
          立即开始创建
        </button>
      </div>
      <div class="hero-decoration">
        <div class="floating-card card-1">📊</div>
        <div class="floating-card card-2">📝</div>
        <div class="floating-card card-3">📈</div>
      </div>
    </section>

    <!-- 标签页切换 -->
    <div class="tabs-container">
      <button 
        @click="activeTab = 'surveys'" 
        :class="['tab-btn', { active: activeTab === 'surveys' }]"
      >
        <span class="tab-icon">📋</span>
        我的问卷
        <span class="tab-count" v-if="surveys.length">{{ surveys.length }}</span>
      </button>
      <button 
        @click="activeTab = 'templates'" 
        :class="['tab-btn', { active: activeTab === 'templates' }]"
      >
        <span class="tab-icon">📁</span>
        问卷模板
        <span class="tab-count" v-if="templates.length">{{ templates.length }}</span>
      </button>
    </div>

    <!-- 问卷列表 -->
    <section v-if="activeTab === 'surveys'" class="content-section">
      <!-- 空状态 -->
      <div v-if="surveys.length === 0" class="empty-state">
        <div class="empty-icon">📭</div>
        <h3>还没有创建任何问卷</h3>
        <p>点击上方按钮开始创建您的第一份问卷</p>
        <button @click="createBlankSurvey" class="btn-create-first">
          创建问卷
        </button>
      </div>

      <!-- 问卷卡片网格 -->
      <div v-else class="survey-grid">
        <div v-for="survey in surveys" :key="survey.id" class="survey-card">
          <div class="card-header">
            <span :class="['status-badge', getStatusClass(survey.status)]">
              {{ getStatusText(survey.status) }}
            </span>
            <div class="card-actions">
              <button @click="copyShareLink(survey.id)" class="action-btn" title="复制链接">
                🔗
              </button>
              <button @click="confirmDelete(survey)" class="action-btn danger" title="删除">
                🗑️
              </button>
            </div>
          </div>
          <div class="card-body">
            <h3 class="card-title">{{ survey.title }}</h3>
            <p class="card-description">{{ survey.description || '暂无描述' }}</p>
            <div class="card-meta">
              <span class="meta-item">
                📅 {{ formatDate(survey.createdAt) }}
              </span>
            </div>
          </div>
          <div class="card-footer">
            <button @click="editSurvey(survey.id)" class="btn-card">
              ✏️ 编辑
            </button>
            <button @click="previewSurvey(survey.id)" class="btn-card outline">
              👁️ 预览
            </button>
            <button @click="viewResults(survey.id)" class="btn-card outline">
              📊 结果
            </button>
            <button 
              v-if="survey.status === 'draft'" 
              @click="handlePublish(survey.id)" 
              class="btn-card success"
            >
              🚀 发布
            </button>
          </div>
        </div>
      </div>
    </section>

    <!-- 模板列表 -->
    <section v-if="activeTab === 'templates'" class="content-section">
      <div class="template-grid">
        <!-- 空白模板 -->
        <div class="template-card blank-template" @click="createBlankSurvey">
          <div class="template-icon">➕</div>
          <h3 class="template-title">空白问卷</h3>
          <p class="template-description">从零开始创建您的问卷</p>
        </div>

        <!-- 预设模板 -->
        <div 
          v-for="template in templates" 
          :key="template.id" 
          class="template-card"
          @click="useTemplate(template.id)"
        >
          <div class="template-icon">📄</div>
          <h3 class="template-title">{{ template.title }}</h3>
          <p class="template-description">{{ template.description }}</p>
          <button class="btn-use-template">使用此模板</button>
        </div>
      </div>
    </section>

    <!-- 删除确认弹窗 -->
    <div v-if="showDeleteModal" class="modal-overlay" @click="cancelDelete">
      <div class="modal-content" @click.stop>
        <div class="modal-icon">⚠️</div>
        <h3>确认删除</h3>
        <p>确定要删除问卷「{{ surveyToDelete?.title }}」吗？此操作不可撤销。</p>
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

/* Survey Grid */
.survey-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: 1.5rem;
}

.survey-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  overflow: hidden;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.survey-card:hover {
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
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
}

.btn-card:hover {
  transform: scale(1.02);
  box-shadow: 0 5px 15px rgba(102, 126, 234, 0.3);
}

.btn-card.outline {
  background: white;
  color: #667eea;
  border: 2px solid #e2e8f0;
}

.btn-card.outline:hover {
  border-color: #667eea;
  background: rgba(102, 126, 234, 0.05);
}

.btn-card.success {
  background: linear-gradient(135deg, #10b981, #059669);
}

.btn-card.success:hover {
  box-shadow: 0 5px 15px rgba(16, 185, 129, 0.3);
}

/* Template Grid */
.template-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
  gap: 1.5rem;
}

.template-card {
  background: rgba(255, 255, 255, 0.95);
  border-radius: 20px;
  padding: 2rem;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
  border: 2px solid transparent;
}

.template-card:hover {
  transform: translateY(-5px);
  border-color: #667eea;
  box-shadow: 0 20px 50px rgba(102, 126, 234, 0.2);
}

.blank-template {
  border: 2px dashed #cbd5e1;
  background: rgba(255, 255, 255, 0.7);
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
  margin-bottom: 1.5rem;
  line-height: 1.5;
}

.btn-use-template {
  padding: 0.75rem 1.5rem;
  background: linear-gradient(135deg, #667eea, #764ba2);
  color: white;
  border: none;
  border-radius: 10px;
  font-size: 0.9rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s ease;
}

.btn-use-template:hover {
  transform: scale(1.05);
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

  .hero-decoration {
    display: none;
  }

  .tabs-container {
    flex-direction: column;
  }

  .survey-grid,
  .template-grid {
    grid-template-columns: 1fr;
  }

  .card-footer {
    flex-direction: column;
  }
}
</style>
