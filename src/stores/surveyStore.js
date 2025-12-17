import { reactive, ref } from 'vue'

// 模拟数据存储（实际项目中应该使用后端 API）
const surveys = ref([])
const surveyResults = ref({})

// 生成唯一 ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 默认问卷模板
const defaultSurveyTemplates = [
  {
    id: 'template-1',
    title: '客户满意度调查',
    description: '了解客户对我们服务的满意程度',
    createdAt: new Date().toISOString(),
    isTemplate: true,
    json: {
      title: '客户满意度调查',
      description: '感谢您参与我们的调查，您的反馈对我们非常重要！',
      logoPosition: 'right',
      pages: [
        {
          name: 'page1',
          title: '基本信息',
          elements: [
            {
              type: 'text',
              name: 'name',
              title: '请输入您的姓名',
              isRequired: true
            },
            {
              type: 'dropdown',
              name: 'age',
              title: '您的年龄段',
              choices: ['18岁以下', '18-25岁', '26-35岁', '36-45岁', '46岁以上']
            }
          ]
        },
        {
          name: 'page2',
          title: '满意度评价',
          elements: [
            {
              type: 'rating',
              name: 'overall',
              title: '您对我们服务的整体满意度',
              rateMin: 1,
              rateMax: 5,
              minRateDescription: '非常不满意',
              maxRateDescription: '非常满意'
            },
            {
              type: 'radiogroup',
              name: 'recommend',
              title: '您是否会向他人推荐我们的服务？',
              choices: ['一定会', '可能会', '不确定', '可能不会', '一定不会']
            }
          ]
        },
        {
          name: 'page3',
          title: '其他建议',
          elements: [
            {
              type: 'comment',
              name: 'suggestions',
              title: '您有什么建议或意见想告诉我们？',
              rows: 4
            }
          ]
        }
      ],
      showProgressBar: 'top',
      progressBarType: 'questions',
      completeText: '提交问卷',
      pageNextText: '下一页',
      pagePrevText: '上一页'
    }
  },
  {
    id: 'template-2',
    title: '员工满意度调查',
    description: '了解员工对公司的满意程度和改进建议',
    createdAt: new Date().toISOString(),
    isTemplate: true,
    json: {
      title: '员工满意度调查',
      description: '您的反馈将帮助我们创建更好的工作环境',
      pages: [
        {
          name: 'page1',
          title: '工作环境',
          elements: [
            {
              type: 'matrix',
              name: 'environment',
              title: '请对以下方面进行评价',
              columns: [
                { value: 1, text: '非常不满意' },
                { value: 2, text: '不满意' },
                { value: 3, text: '一般' },
                { value: 4, text: '满意' },
                { value: 5, text: '非常满意' }
              ],
              rows: [
                { value: 'office', text: '办公环境' },
                { value: 'equipment', text: '办公设备' },
                { value: 'atmosphere', text: '工作氛围' }
              ]
            }
          ]
        },
        {
          name: 'page2',
          title: '团队协作',
          elements: [
            {
              type: 'boolean',
              name: 'teamwork',
              title: '您认为团队协作是否顺畅？',
              labelTrue: '是',
              labelFalse: '否'
            },
            {
              type: 'checkbox',
              name: 'improvements',
              title: '您认为哪些方面需要改进？（可多选）',
              choices: ['沟通效率', '会议安排', '项目管理', '资源分配', '培训机会']
            }
          ]
        }
      ],
      showProgressBar: 'top',
      completeText: '提交问卷',
      pageNextText: '下一页',
      pagePrevText: '上一页'
    }
  }
]

// 初始化存储
const initStore = () => {
  const storedSurveys = localStorage.getItem('surveys')
  const storedResults = localStorage.getItem('surveyResults')
  
  if (storedSurveys) {
    surveys.value = JSON.parse(storedSurveys)
  }
  
  if (storedResults) {
    surveyResults.value = JSON.parse(storedResults)
  }
}

// 保存到本地存储
const saveToStorage = () => {
  localStorage.setItem('surveys', JSON.stringify(surveys.value))
  localStorage.setItem('surveyResults', JSON.stringify(surveyResults.value))
}

// 获取所有问卷
const getSurveys = () => {
  return surveys.value
}

// 获取问卷模板
const getTemplates = () => {
  return defaultSurveyTemplates
}

// 根据 ID 获取问卷
const getSurveyById = (id) => {
  // 先从用户创建的问卷中查找
  let survey = surveys.value.find(s => s.id === id)
  if (survey) return survey
  
  // 再从模板中查找
  return defaultSurveyTemplates.find(t => t.id === id)
}

// 创建新问卷
const createSurvey = (surveyData) => {
  const newSurvey = {
    id: generateId(),
    title: surveyData.title || '未命名问卷',
    description: surveyData.description || '',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'draft',
    json: surveyData.json || {
      title: surveyData.title || '未命名问卷',
      pages: [
        {
          name: 'page1',
          elements: []
        }
      ]
    }
  }
  
  surveys.value.unshift(newSurvey)
  saveToStorage()
  return newSurvey
}

// 更新问卷
const updateSurvey = (id, surveyData) => {
  const index = surveys.value.findIndex(s => s.id === id)
  if (index !== -1) {
    surveys.value[index] = {
      ...surveys.value[index],
      ...surveyData,
      updatedAt: new Date().toISOString()
    }
    saveToStorage()
    return surveys.value[index]
  }
  return null
}

// 删除问卷
const deleteSurvey = (id) => {
  const index = surveys.value.findIndex(s => s.id === id)
  if (index !== -1) {
    surveys.value.splice(index, 1)
    // 同时删除相关结果
    delete surveyResults.value[id]
    saveToStorage()
    return true
  }
  return false
}

// 发布问卷
const publishSurvey = (id) => {
  return updateSurvey(id, { status: 'published' })
}

// 提交问卷结果
const submitResult = (surveyId, result) => {
  if (!surveyResults.value[surveyId]) {
    surveyResults.value[surveyId] = []
  }
  
  surveyResults.value[surveyId].push({
    id: generateId(),
    submittedAt: new Date().toISOString(),
    data: result
  })
  
  saveToStorage()
  return true
}

// 获取问卷结果
const getResults = (surveyId) => {
  return surveyResults.value[surveyId] || []
}

// 从模板创建问卷
const createFromTemplate = (templateId) => {
  const template = defaultSurveyTemplates.find(t => t.id === templateId)
  if (template) {
    return createSurvey({
      title: template.title + ' (副本)',
      description: template.description,
      json: { ...template.json }
    })
  }
  return null
}

// 初始化
initStore()

export {
  surveys,
  surveyResults,
  getSurveys,
  getTemplates,
  getSurveyById,
  createSurvey,
  updateSurvey,
  deleteSurvey,
  publishSurvey,
  submitResult,
  getResults,
  createFromTemplate
}
