<script setup>
import { useRouter, useRoute } from 'vue-router'
import { computed, ref, onMounted, watch } from 'vue'
import { DataBoard, Edit, Search } from '@element-plus/icons-vue'
import './assets/main.css'
import './styles/org-chart.css'
import './styles/animations.css'

const router = useRouter()
const route = useRoute()

// 导航菜单
const navItems = [
  { name: '项目总览', path: '/', key: 'project-overview', icon: DataBoard },
  { name: '设计项目', path: '/design', key: 'design-project', icon: Edit },
  { name: '查询', path: '/query', key: 'query', icon: Search }
]

// 当前激活的导航项
const activeNav = computed(() => {
  return navItems.find(item => item.path === route.path)?.key || 'project-overview'
})

// 滑动指示器位置
const indicatorPosition = ref(0)
const indicatorWidth = ref(0)

// 导航点击处理
const handleNavClick = (path, index) => {
  router.push(path)
  updateIndicator(index)
}

// 更新滑动指示器
const updateIndicator = (index) => {
  const navItems = document.querySelectorAll('.nav-item')
  if (navItems[index]) {
    const item = navItems[index]
    const rect = item.getBoundingClientRect()
    const container = document.querySelector('.nav-menu')
    const containerRect = container.getBoundingClientRect()

    indicatorPosition.value = rect.left - containerRect.left
    indicatorWidth.value = rect.width
  }
}

// 监听路由变化更新指示器
const updateIndicatorOnRouteChange = () => {
  const currentIndex = navItems.findIndex(item => item.path === route.path)
  if (currentIndex !== -1) {
    setTimeout(() => updateIndicator(currentIndex), 100)
  }
}

// 组件挂载后更新指示器
onMounted(() => {
  updateIndicatorOnRouteChange()
})

// 监听路由变化
watch(() => route.path, () => {
  updateIndicatorOnRouteChange()
})
</script>

<template>
  <div id="app">
    <!-- 顶部导航栏 -->
    <div class="app-header">
      <div class="header-content">
        <div class="header-left">
          <h1 class="app-title">绩效统计</h1>
        </div>
        <div class="header-right">
          <nav class="nav-menu">
            <div class="nav-indicator"
                 :style="{
                   left: indicatorPosition + 'px',
                   width: indicatorWidth + 'px'
                 }"></div>
            <div
              v-for="(item, index) in navItems"
              :key="item.key"
              class="nav-item"
              :class="{ active: activeNav === item.key }"
              @click="handleNavClick(item.path, index)"
            >
              <el-icon class="nav-icon">
                <component :is="item.icon" />
              </el-icon>
              <span class="nav-text">{{ item.name }}</span>
            </div>
          </nav>
        </div>
      </div>
    </div>

    <!-- 主要内容区域 -->
    <div class="app-content">
      <router-view />
    </div>
  </div>
</template>

<style>
#app {
  height: 100vh;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
}

* {
  box-sizing: border-box;
}

body {
  margin: 0;
  padding: 0;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif;
}

/* 顶部导航栏样式 - 毛玻璃效果 */
.app-header {
  background: rgba(255, 255, 255, 0.8);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
  border-bottom: 1px solid rgba(255, 255, 255, 0.2);
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  position: relative;
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
}

.header-left .app-title {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
  background: linear-gradient(135deg, #409eff, #67c23a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
}

.header-right {
  display: flex;
  align-items: center;
}

.nav-menu {
  display: flex;
  gap: 0;
  position: relative;
}

.nav-indicator {
  position: absolute;
  bottom: 0;
  height: 3px;
  background: linear-gradient(90deg, #409eff, #67c23a);
  border-radius: 2px;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  z-index: 1;
}

.nav-item {
  padding: 12px 24px;
  color: #606266;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border-radius: 8px;
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0 4px;
  overflow: hidden;
}

.nav-item::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: linear-gradient(135deg, rgba(64, 158, 255, 0.1), rgba(103, 194, 58, 0.1));
  opacity: 0;
  transition: opacity 0.3s ease;
  z-index: -1;
}

.nav-item:hover {
  color: #409eff;
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.15);
}

.nav-item:hover::before {
  opacity: 1;
}

.nav-item.active {
  color: #409eff;
  background: rgba(64, 158, 255, 0.1);
  transform: translateY(-1px);
  box-shadow: 0 4px 15px rgba(64, 158, 255, 0.2);
}

.nav-item.active::before {
  opacity: 1;
}

.nav-icon {
  font-size: 18px;
  transition: transform 0.3s ease;
}

.nav-item:hover .nav-icon {
  transform: scale(1.1);
}

.nav-text {
  font-weight: 500;
  transition: font-weight 0.3s ease;
}

.nav-item.active .nav-text {
  font-weight: 600;
}

/* 主要内容区域 */
.app-content {
  flex: 1;
  overflow: hidden;
  min-height: 0;
}
</style>
