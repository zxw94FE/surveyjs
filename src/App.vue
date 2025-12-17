<script setup>
import { RouterView, RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'

const route = useRoute()

// 判断是否为全屏页面（创建考试页面、考试进行页面）
const isFullScreenPage = computed(() => {
  return route.path.includes('/exam/creator') || 
         route.name === 'ExamView' ||
         route.path.includes('/survey/creator') ||
         route.name === 'Survey'
})

// 判断是否为考试系统页面
const isExamPage = computed(() => route.path.startsWith('/exam') || route.path === '/')
// 判断是否为问卷系统页面
const isSurveySystemPage = computed(() => route.path.startsWith('/survey'))
</script>

<template>
  <div class="app-container">
    <!-- 导航栏 -->
    <header class="app-header" v-if="!isFullScreenPage">
      <nav class="nav-container">
        <!-- 考试系统导航 -->
        <template v-if="isExamPage">
          <RouterLink to="/" class="logo-link">
            <span class="logo-icon">📝</span>
            <span class="logo-text">在线考试系统</span>
          </RouterLink>
          <div class="nav-links">
            <RouterLink to="/" class="nav-link" exact>
              <span class="nav-icon">🏠</span>
              考试中心
            </RouterLink>
            <RouterLink to="/exam/creator" class="nav-link btn-create">
              <span class="nav-icon">➕</span>
              创建考试
            </RouterLink>
            <RouterLink to="/survey" class="nav-link nav-switch">
              <span class="nav-icon">📋</span>
              问卷系统
            </RouterLink>
          </div>
        </template>

        <!-- 问卷系统导航 -->
        <template v-else-if="isSurveySystemPage">
          <RouterLink to="/survey" class="logo-link">
            <span class="logo-icon">📋</span>
            <span class="logo-text">问卷调查系统</span>
          </RouterLink>
          <div class="nav-links">
            <RouterLink to="/survey" class="nav-link">
              <span class="nav-icon">🏠</span>
              首页
            </RouterLink>
            <RouterLink to="/survey/creator" class="nav-link btn-create">
              <span class="nav-icon">➕</span>
              创建问卷
            </RouterLink>
            <RouterLink to="/" class="nav-link nav-switch">
              <span class="nav-icon">📝</span>
              考试系统
            </RouterLink>
          </div>
        </template>
      </nav>
    </header>

    <!-- 主内容区域 -->
    <main class="main-content" :class="{ 'full-height': isFullScreenPage }">
      <RouterView />
    </main>

    <!-- 页脚 -->
    <footer class="app-footer" v-if="!isFullScreenPage">
      <p v-if="isExamPage">© 2024 在线考试系统 - 基于 SurveyJS 构建</p>
      <p v-else>© 2024 问卷调查系统 - 基于 SurveyJS 构建</p>
    </footer>
  </div>
</template>

<style scoped>
.app-container {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: linear-gradient(135deg, #1e3c72 0%, #2a5298 50%, #667eea 100%);
}

.app-header {
  background: rgba(255, 255, 255, 0.98);
  backdrop-filter: blur(20px);
  box-shadow: 0 4px 30px rgba(0, 0, 0, 0.12);
  position: sticky;
  top: 0;
  z-index: 100;
  border-bottom: 1px solid rgba(102, 126, 234, 0.1);
}

.nav-container {
  max-width: 1400px;
  margin: 0 auto;
  padding: 1rem 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo-link {
  display: flex;
  align-items: center;
  gap: 0.75rem;
  text-decoration: none;
  color: #1a1a2e;
  font-weight: 700;
  font-size: 1.5rem;
  transition: transform 0.3s ease;
}

.logo-link:hover {
  transform: scale(1.02);
}

.logo-icon {
  font-size: 2rem;
  filter: drop-shadow(0 2px 4px rgba(0, 0, 0, 0.1));
}

.logo-text {
  background: linear-gradient(135deg, #1e3c72, #2a5298, #667eea);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  font-weight: 800;
  letter-spacing: -0.5px;
}

.nav-links {
  display: flex;
  gap: 0.75rem;
  align-items: center;
}

.nav-link {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  padding: 0.75rem 1.25rem;
  text-decoration: none;
  color: #4a5568;
  font-weight: 500;
  border-radius: 12px;
  transition: all 0.3s ease;
  font-size: 0.95rem;
}

.nav-link:hover {
  background: rgba(102, 126, 234, 0.1);
  color: #667eea;
  transform: translateY(-1px);
}

.nav-link.router-link-exact-active,
.nav-link.router-link-active:not(.nav-switch) {
  background: rgba(102, 126, 234, 0.15);
  color: #2a5298;
}

.btn-create {
  background: linear-gradient(135deg, #1e3c72, #2a5298);
  color: white !important;
  box-shadow: 0 4px 15px rgba(30, 60, 114, 0.4);
  font-weight: 600;
}

.btn-create:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 25px rgba(30, 60, 114, 0.5);
  background: linear-gradient(135deg, #162d54, #1e3c72);
}

.nav-switch {
  background: rgba(102, 126, 234, 0.08);
  border: 1px solid rgba(102, 126, 234, 0.2);
}

.nav-switch:hover {
  background: rgba(102, 126, 234, 0.15);
  border-color: rgba(102, 126, 234, 0.3);
}

.nav-icon {
  font-size: 1.1rem;
}

.main-content {
  flex: 1;
  padding: 2rem;
}

.main-content.full-height {
  padding: 0;
  display: flex;
  flex-direction: column;
}

.app-footer {
  background: rgba(15, 23, 42, 0.95);
  backdrop-filter: blur(10px);
  color: rgba(255, 255, 255, 0.7);
  text-align: center;
  padding: 1.5rem;
  font-size: 0.9rem;
  border-top: 1px solid rgba(255, 255, 255, 0.1);
}

.app-footer p {
  margin: 0;
}

@media (max-width: 768px) {
  .nav-container {
    padding: 1rem;
    flex-direction: column;
    gap: 1rem;
  }

  .nav-links {
    width: 100%;
    justify-content: center;
    flex-wrap: wrap;
  }

  .nav-link {
    padding: 0.6rem 1rem;
    font-size: 0.9rem;
  }

  .main-content {
    padding: 1rem;
  }

  .logo-link {
    font-size: 1.25rem;
  }

  .logo-icon {
    font-size: 1.5rem;
  }
}
</style>
