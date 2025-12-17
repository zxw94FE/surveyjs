<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { getSurveyById, getResults } from '../stores/surveyStore'

const route = useRoute()
const router = useRouter()
const surveyInfo = ref(null)
const results = ref([])
const isLoading = ref(true)
const selectedResult = ref(null)

onMounted(() => {
  loadResults()
})

const loadResults = () => {
  const id = route.params.id
  const survey = getSurveyById(id)
  
  if (survey) {
    surveyInfo.value = survey
    results.value = getResults(id)
  }
  isLoading.value = false
}

const totalResponses = computed(() => results.value.length)

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleString('zh-CN')
}

const goBack = () => router.push('/')

const viewDetail = (result) => {
  selectedResult.value = result
}

const closeDetail = () => {
  selectedResult.value = null
}

const getQuestionLabel = (key) => {
  if (!surveyInfo.value?.json?.pages) return key
  for (const page of surveyInfo.value.json.pages) {
    for (const element of page.elements || []) {
      if (element.name === key) return element.title || key
    }
  }
  return key
}

const formatValue = (value) => {
  if (Array.isArray(value)) return value.join(', ')
  if (typeof value === 'object') return JSON.stringify(value, null, 2)
  return String(value)
}
</script>

<template>
  <div class="results-page">
    <div class="results-header">
      <button @click="goBack" class="btn-back">← 返回列表</button>
      <h1>{{ surveyInfo?.title || '问卷结果' }}</h1>
    </div>

    <div class="stats-cards">
      <div class="stat-card">
        <div class="stat-icon">📊</div>
        <div class="stat-info">
          <span class="stat-value">{{ totalResponses }}</span>
          <span class="stat-label">总回复数</span>
        </div>
      </div>
    </div>

    <div v-if="results.length === 0" class="empty-state">
      <div class="empty-icon">📭</div>
      <h3>暂无回复</h3>
      <p>分享问卷链接以收集回复</p>
    </div>

    <div v-else class="results-table-container">
      <table class="results-table">
        <thead>
          <tr>
            <th>#</th>
            <th>提交时间</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(result, index) in results" :key="result.id">
            <td>{{ index + 1 }}</td>
            <td>{{ formatDate(result.submittedAt) }}</td>
            <td>
              <button @click="viewDetail(result)" class="btn-view">查看详情</button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 详情弹窗 -->
    <div v-if="selectedResult" class="modal-overlay" @click="closeDetail">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <h3>回复详情</h3>
          <button @click="closeDetail" class="btn-close">×</button>
        </div>
        <div class="modal-body">
          <div class="detail-item" v-for="(value, key) in selectedResult.data" :key="key">
            <div class="detail-label">{{ getQuestionLabel(key) }}</div>
            <div class="detail-value">{{ formatValue(value) }}</div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
.results-page { max-width: 1000px; margin: 0 auto; }
.results-header { display: flex; align-items: center; gap: 1rem; margin-bottom: 2rem; background: rgba(255,255,255,0.95); padding: 1.5rem; border-radius: 16px; }
.results-header h1 { margin: 0; color: #1a1a2e; flex: 1; }
.btn-back { padding: 0.75rem 1.25rem; background: white; border: 2px solid #e2e8f0; border-radius: 10px; color: #64748b; font-weight: 600; cursor: pointer; }
.btn-back:hover { border-color: #667eea; color: #667eea; }
.stats-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-bottom: 2rem; }
.stat-card { display: flex; align-items: center; gap: 1rem; background: rgba(255,255,255,0.95); padding: 1.5rem; border-radius: 16px; box-shadow: 0 10px 30px rgba(0,0,0,0.1); }
.stat-icon { font-size: 2.5rem; }
.stat-value { font-size: 2rem; font-weight: 700; color: #667eea; display: block; }
.stat-label { color: #64748b; }
.empty-state { background: rgba(255,255,255,0.95); padding: 4rem; text-align: center; border-radius: 16px; }
.empty-icon { font-size: 4rem; margin-bottom: 1rem; }
.results-table-container { background: rgba(255,255,255,0.95); border-radius: 16px; overflow: hidden; }
.results-table { width: 100%; border-collapse: collapse; }
.results-table th, .results-table td { padding: 1rem 1.5rem; text-align: left; border-bottom: 1px solid #e2e8f0; }
.results-table th { background: #f8fafc; font-weight: 600; color: #64748b; }
.btn-view { padding: 0.5rem 1rem; background: linear-gradient(135deg, #667eea, #764ba2); color: white; border: none; border-radius: 8px; cursor: pointer; font-weight: 600; }
.modal-overlay { position: fixed; top: 0; left: 0; right: 0; bottom: 0; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; }
.modal-content { background: white; border-radius: 20px; max-width: 600px; width: 90%; max-height: 80vh; overflow: auto; }
.modal-header { display: flex; justify-content: space-between; align-items: center; padding: 1.5rem; border-bottom: 1px solid #e2e8f0; }
.modal-header h3 { margin: 0; }
.btn-close { width: 36px; height: 36px; border: none; background: #f1f5f9; border-radius: 50%; font-size: 1.5rem; cursor: pointer; }
.modal-body { padding: 1.5rem; }
.detail-item { margin-bottom: 1.5rem; }
.detail-label { font-weight: 600; color: #64748b; margin-bottom: 0.5rem; }
.detail-value { color: #1a1a2e; padding: 0.75rem; background: #f8fafc; border-radius: 8px; }
</style>
