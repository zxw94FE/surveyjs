import { ref } from 'vue'

// 考试数据存储
const exams = ref([])
// 考试结果/成绩记录
const examResults = ref([])

// 生成唯一 ID
const generateId = () => {
  return Date.now().toString(36) + Math.random().toString(36).substr(2)
}

// 默认考试模板
const defaultExamTemplates = [
  {
    id: 'exam-template-1',
    title: 'JavaScript 基础测试',
    description: '测试 JavaScript 基础知识掌握程度',
    category: '前端开发',
    difficulty: 'easy',
    timeLimit: 30, // 分钟
    passingScore: 60, // 及格分数
    totalScore: 100,
    createdAt: new Date().toISOString(),
    isTemplate: true,
    json: {
      title: 'JavaScript 基础测试',
      description: '本测试包含 10 道题目，满分 100 分，60 分及格。请在规定时间内完成。',
      showProgressBar: 'top',
      progressBarType: 'questions',
      showTimerPanel: 'top',
      maxTimeToFinish: 30 * 60, // 秒
      showTimerPanelMode: 'all',
      firstPageIsStarted: true,
      startSurveyText: '开始考试',
      completeText: '提交考试',
      pageNextText: '下一题',
      pagePrevText: '上一题',
      showQuestionNumbers: 'on',
      questionsOnPageMode: 'questionPerPage',
      pages: [
        {
          name: 'startPage',
          elements: [
            {
              type: 'html',
              name: 'intro',
              html: `
                <div style="text-align: center; padding: 40px 20px;">
                  <h2 style="color: #667eea; margin-bottom: 20px;">📝 JavaScript 基础测试</h2>
                  <div style="background: #f8fafc; border-radius: 12px; padding: 24px; max-width: 500px; margin: 0 auto;">
                    <p style="color: #64748b; margin-bottom: 16px;">
                      <strong>考试说明：</strong>
                    </p>
                    <ul style="text-align: left; color: #475569; line-height: 2;">
                      <li>本测试共 <strong>10</strong> 道题目</li>
                      <li>满分 <strong>100</strong> 分，及格分数 <strong>60</strong> 分</li>
                      <li>考试时间 <strong>30</strong> 分钟</li>
                      <li>每题 <strong>10</strong> 分</li>
                      <li>提交后不可修改答案</li>
                    </ul>
                  </div>
                  <p style="color: #94a3b8; margin-top: 20px; font-size: 14px;">
                    点击"开始考试"按钮后将开始计时
                  </p>
                </div>
              `
            }
          ]
        },
        {
          name: 'page1',
          elements: [
            {
              type: 'radiogroup',
              name: 'q1',
              title: 'JavaScript 中，以下哪个关键字用于声明常量？',
              isRequired: true,
              correctAnswer: 'const',
              score: 10,
              choices: [
                { value: 'var', text: 'var' },
                { value: 'let', text: 'let' },
                { value: 'const', text: 'const' },
                { value: 'static', text: 'static' }
              ]
            }
          ]
        },
        {
          name: 'page2',
          elements: [
            {
              type: 'radiogroup',
              name: 'q2',
              title: 'typeof null 的返回值是什么？',
              isRequired: true,
              correctAnswer: 'object',
              score: 10,
              choices: [
                { value: 'null', text: '"null"' },
                { value: 'undefined', text: '"undefined"' },
                { value: 'object', text: '"object"' },
                { value: 'number', text: '"number"' }
              ]
            }
          ]
        },
        {
          name: 'page3',
          elements: [
            {
              type: 'radiogroup',
              name: 'q3',
              title: '以下哪个方法可以将数组转换为字符串？',
              isRequired: true,
              correctAnswer: 'join',
              score: 10,
              choices: [
                { value: 'split', text: 'split()' },
                { value: 'join', text: 'join()' },
                { value: 'concat', text: 'concat()' },
                { value: 'slice', text: 'slice()' }
              ]
            }
          ]
        },
        {
          name: 'page4',
          elements: [
            {
              type: 'checkbox',
              name: 'q4',
              title: '以下哪些是 JavaScript 的基本数据类型？（多选）',
              isRequired: true,
              correctAnswer: ['string', 'number', 'boolean', 'undefined'],
              score: 10,
              choices: [
                { value: 'string', text: 'String' },
                { value: 'number', text: 'Number' },
                { value: 'boolean', text: 'Boolean' },
                { value: 'array', text: 'Array' },
                { value: 'undefined', text: 'Undefined' },
                { value: 'object', text: 'Object' }
              ]
            }
          ]
        },
        {
          name: 'page5',
          elements: [
            {
              type: 'radiogroup',
              name: 'q5',
              title: '在 JavaScript 中，=== 和 == 的区别是什么？',
              isRequired: true,
              correctAnswer: 'strict',
              score: 10,
              choices: [
                { value: 'same', text: '完全相同，没有区别' },
                { value: 'strict', text: '=== 是严格相等，会比较类型；== 只比较值' },
                { value: 'opposite', text: '=== 只比较值；== 会比较类型' },
                { value: 'assign', text: '=== 是赋值运算符' }
              ]
            }
          ]
        },
        {
          name: 'page6',
          elements: [
            {
              type: 'boolean',
              name: 'q6',
              title: 'JavaScript 是一种强类型语言',
              isRequired: true,
              correctAnswer: false,
              score: 10,
              labelTrue: '正确',
              labelFalse: '错误'
            }
          ]
        },
        {
          name: 'page7',
          elements: [
            {
              type: 'radiogroup',
              name: 'q7',
              title: '以下代码输出什么？\n\nconsole.log(1 + "2" + 3)',
              isRequired: true,
              correctAnswer: '123',
              score: 10,
              choices: [
                { value: '6', text: '6' },
                { value: '123', text: '"123"' },
                { value: '15', text: '"15"' },
                { value: 'error', text: '报错' }
              ]
            }
          ]
        },
        {
          name: 'page8',
          elements: [
            {
              type: 'radiogroup',
              name: 'q8',
              title: 'Promise 的三种状态是什么？',
              isRequired: true,
              correctAnswer: 'pending-fulfilled-rejected',
              score: 10,
              choices: [
                { value: 'pending-fulfilled-rejected', text: 'pending, fulfilled, rejected' },
                { value: 'start-success-fail', text: 'start, success, fail' },
                { value: 'init-done-error', text: 'init, done, error' },
                { value: 'waiting-resolved-rejected', text: 'waiting, resolved, rejected' }
              ]
            }
          ]
        },
        {
          name: 'page9',
          elements: [
            {
              type: 'radiogroup',
              name: 'q9',
              title: '箭头函数中的 this 指向什么？',
              isRequired: true,
              correctAnswer: 'lexical',
              score: 10,
              choices: [
                { value: 'window', text: '始终指向 window 对象' },
                { value: 'caller', text: '指向调用者' },
                { value: 'lexical', text: '继承外层作用域的 this' },
                { value: 'undefined', text: '始终是 undefined' }
              ]
            }
          ]
        },
        {
          name: 'page10',
          elements: [
            {
              type: 'radiogroup',
              name: 'q10',
              title: '以下哪个方法可以阻止事件冒泡？',
              isRequired: true,
              correctAnswer: 'stopPropagation',
              score: 10,
              choices: [
                { value: 'preventDefault', text: 'preventDefault()' },
                { value: 'stopPropagation', text: 'stopPropagation()' },
                { value: 'stopBubbling', text: 'stopBubbling()' },
                { value: 'cancelEvent', text: 'cancelEvent()' }
              ]
            }
          ]
        }
      ],
      completedHtml: `
        <div style="text-align: center; padding: 60px 20px;">
          <div style="font-size: 80px; margin-bottom: 20px;">🎉</div>
          <h2 style="color: #667eea; margin-bottom: 16px;">考试已提交！</h2>
          <p style="color: #64748b;">正在计算成绩，请稍候...</p>
        </div>
      `
    }
  },
  {
    id: 'exam-template-2',
    title: 'Vue.js 入门测试',
    description: '测试 Vue.js 框架基础知识',
    category: '前端开发',
    difficulty: 'medium',
    timeLimit: 20,
    passingScore: 60,
    totalScore: 100,
    createdAt: new Date().toISOString(),
    isTemplate: true,
    json: {
      title: 'Vue.js 入门测试',
      description: '本测试包含 5 道题目，满分 100 分',
      showProgressBar: 'top',
      maxTimeToFinish: 20 * 60,
      showTimerPanel: 'top',
      firstPageIsStarted: true,
      startSurveyText: '开始考试',
      completeText: '提交考试',
      pages: [
        {
          name: 'startPage',
          elements: [
            {
              type: 'html',
              name: 'intro',
              html: `
                <div style="text-align: center; padding: 40px 20px;">
                  <h2 style="color: #42b883; margin-bottom: 20px;">🌿 Vue.js 入门测试</h2>
                  <div style="background: #f8fafc; border-radius: 12px; padding: 24px; max-width: 500px; margin: 0 auto;">
                    <ul style="text-align: left; color: #475569; line-height: 2;">
                      <li>共 <strong>5</strong> 道题目，每题 <strong>20</strong> 分</li>
                      <li>考试时间 <strong>20</strong> 分钟</li>
                      <li>及格分数 <strong>60</strong> 分</li>
                    </ul>
                  </div>
                </div>
              `
            }
          ]
        },
        {
          name: 'page1',
          elements: [
            {
              type: 'radiogroup',
              name: 'vue_q1',
              title: 'Vue 3 使用什么函数创建应用实例？',
              isRequired: true,
              correctAnswer: 'createApp',
              score: 20,
              choices: [
                { value: 'new Vue', text: 'new Vue()' },
                { value: 'createApp', text: 'createApp()' },
                { value: 'Vue.create', text: 'Vue.create()' },
                { value: 'initVue', text: 'initVue()' }
              ]
            }
          ]
        },
        {
          name: 'page2',
          elements: [
            {
              type: 'radiogroup',
              name: 'vue_q2',
              title: 'Vue 中用于双向数据绑定的指令是？',
              isRequired: true,
              correctAnswer: 'v-model',
              score: 20,
              choices: [
                { value: 'v-bind', text: 'v-bind' },
                { value: 'v-model', text: 'v-model' },
                { value: 'v-on', text: 'v-on' },
                { value: 'v-text', text: 'v-text' }
              ]
            }
          ]
        },
        {
          name: 'page3',
          elements: [
            {
              type: 'checkbox',
              name: 'vue_q3',
              title: 'Vue 3 Composition API 包含以下哪些函数？（多选）',
              isRequired: true,
              correctAnswer: ['ref', 'reactive', 'computed'],
              score: 20,
              choices: [
                { value: 'ref', text: 'ref()' },
                { value: 'reactive', text: 'reactive()' },
                { value: 'computed', text: 'computed()' },
                { value: 'data', text: 'data()' },
                { value: 'methods', text: 'methods()' }
              ]
            }
          ]
        },
        {
          name: 'page4',
          elements: [
            {
              type: 'boolean',
              name: 'vue_q4',
              title: 'Vue 的响应式系统可以自动追踪依赖并更新视图',
              isRequired: true,
              correctAnswer: true,
              score: 20,
              labelTrue: '正确',
              labelFalse: '错误'
            }
          ]
        },
        {
          name: 'page5',
          elements: [
            {
              type: 'radiogroup',
              name: 'vue_q5',
              title: 'v-if 和 v-show 的主要区别是什么？',
              isRequired: true,
              correctAnswer: 'render',
              score: 20,
              choices: [
                { value: 'same', text: '完全相同，没有区别' },
                { value: 'render', text: 'v-if 条件性渲染，v-show 切换 CSS display' },
                { value: 'opposite', text: 'v-show 条件性渲染，v-if 切换 CSS display' },
                { value: 'speed', text: 'v-if 更快' }
              ]
            }
          ]
        }
      ]
    }
  }
]

// 初始化存储
const initStore = () => {
  const storedExams = localStorage.getItem('exams')
  const storedResults = localStorage.getItem('examResults')
  
  if (storedExams) {
    exams.value = JSON.parse(storedExams)
  }
  
  if (storedResults) {
    examResults.value = JSON.parse(storedResults)
  }
}

// 保存到本地存储
const saveToStorage = () => {
  localStorage.setItem('exams', JSON.stringify(exams.value))
  localStorage.setItem('examResults', JSON.stringify(examResults.value))
}

// 获取所有考试
const getExams = () => {
  return exams.value
}

// 获取考试模板
const getTemplates = () => {
  return defaultExamTemplates
}

// 根据 ID 获取考试
const getExamById = (id) => {
  let exam = exams.value.find(e => e.id === id)
  if (exam) return exam
  return defaultExamTemplates.find(t => t.id === id)
}

// 创建新考试
const createExam = (examData) => {
  const newExam = {
    id: generateId(),
    title: examData.title || '未命名考试',
    description: examData.description || '',
    category: examData.category || '未分类',
    difficulty: examData.difficulty || 'medium',
    timeLimit: examData.timeLimit || 60,
    passingScore: examData.passingScore || 60,
    totalScore: examData.totalScore || 100,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    status: 'draft',
    json: examData.json || {
      title: examData.title || '未命名考试',
      pages: [{ name: 'page1', elements: [] }]
    }
  }
  
  exams.value.unshift(newExam)
  saveToStorage()
  return newExam
}

// 更新考试
const updateExam = (id, examData) => {
  const index = exams.value.findIndex(e => e.id === id)
  if (index !== -1) {
    exams.value[index] = {
      ...exams.value[index],
      ...examData,
      updatedAt: new Date().toISOString()
    }
    saveToStorage()
    return exams.value[index]
  }
  return null
}

// 删除考试
const deleteExam = (id) => {
  const index = exams.value.findIndex(e => e.id === id)
  if (index !== -1) {
    exams.value.splice(index, 1)
    saveToStorage()
    return true
  }
  return false
}

// 发布考试
const publishExam = (id) => {
  return updateExam(id, { status: 'published' })
}

// 计算考试成绩
const calculateScore = (exam, answers) => {
  let totalScore = 0
  let correctCount = 0
  let totalQuestions = 0
  const questionResults = []
  
  // 遍历所有页面和题目
  if (exam.json && exam.json.pages) {
    exam.json.pages.forEach(page => {
      if (page.elements) {
        page.elements.forEach(element => {
          // 排除 HTML 元素（说明文字等）
          if (element.type === 'html') return
          
          totalQuestions++
          const questionName = element.name
          const userAnswer = answers[questionName]
          const correctAnswer = element.correctAnswer
          const questionScore = element.score || 10
          
          let isCorrect = false
          
          // 判断答案是否正确
          if (Array.isArray(correctAnswer)) {
            // 多选题
            if (Array.isArray(userAnswer)) {
              isCorrect = correctAnswer.length === userAnswer.length &&
                correctAnswer.every(a => userAnswer.includes(a))
            }
          } else {
            // 单选题、判断题等
            isCorrect = userAnswer === correctAnswer
          }
          
          if (isCorrect) {
            correctCount++
            totalScore += questionScore
          }
          
          questionResults.push({
            name: questionName,
            title: element.title,
            type: element.type,
            userAnswer,
            correctAnswer,
            isCorrect,
            score: isCorrect ? questionScore : 0,
            maxScore: questionScore
          })
        })
      }
    })
  }
  
  return {
    totalScore,
    correctCount,
    totalQuestions,
    accuracy: totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0,
    questionResults
  }
}

// 提交考试结果
const submitExamResult = (examId, answers, timeSpent) => {
  const exam = getExamById(examId)
  if (!exam) return null
  
  const scoreResult = calculateScore(exam, answers)
  const passed = scoreResult.totalScore >= (exam.passingScore || 60)
  
  const result = {
    id: generateId(),
    examId,
    examTitle: exam.title,
    submittedAt: new Date().toISOString(),
    timeSpent, // 用时（秒）
    answers,
    ...scoreResult,
    passingScore: exam.passingScore || 60,
    passed
  }
  
  examResults.value.unshift(result)
  saveToStorage()
  return result
}

// 获取考试结果
const getExamResults = (examId = null) => {
  if (examId) {
    return examResults.value.filter(r => r.examId === examId)
  }
  return examResults.value
}

// 获取单个结果
const getResultById = (resultId) => {
  return examResults.value.find(r => r.id === resultId)
}

// 从模板创建考试
const createFromTemplate = (templateId) => {
  const template = defaultExamTemplates.find(t => t.id === templateId)
  if (template) {
    return createExam({
      title: template.title + ' (副本)',
      description: template.description,
      category: template.category,
      difficulty: template.difficulty,
      timeLimit: template.timeLimit,
      passingScore: template.passingScore,
      totalScore: template.totalScore,
      json: JSON.parse(JSON.stringify(template.json))
    })
  }
  return null
}

// 获取难度标签
const getDifficultyLabel = (difficulty) => {
  const map = {
    easy: '简单',
    medium: '中等',
    hard: '困难'
  }
  return map[difficulty] || difficulty
}

// 格式化时间
const formatDuration = (seconds) => {
  const mins = Math.floor(seconds / 60)
  const secs = seconds % 60
  return `${mins}分${secs}秒`
}

// 初始化
initStore()

export {
  exams,
  examResults,
  getExams,
  getTemplates,
  getExamById,
  createExam,
  updateExam,
  deleteExam,
  publishExam,
  calculateScore,
  submitExamResult,
  getExamResults,
  getResultById,
  createFromTemplate,
  getDifficultyLabel,
  formatDuration
}
