<script setup>
import { useRouter, useRoute } from 'vue-router'
import { computed } from 'vue'
import './styles/org-chart.css'

const router = useRouter()
const route = useRoute()

// 导航菜单
const navItems = [
  { name: '项目总览', path: '/', key: 'project-overview' },
  { name: '设计项目', path: '/design', key: 'design-project' },
  { name: '查询', path: '/query', key: 'query' }
]

// 当前激活的导航项
const activeNav = computed(() => {
  return navItems.find(item => item.path === route.path)?.key || 'project-overview'
})

// 导航点击处理
const handleNavClick = (path) => {
  router.push(path)
}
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
            <div 
              v-for="item in navItems" 
              :key="item.key"
              class="nav-item"
              :class="{ active: activeNav === item.key }"
              @click="handleNavClick(item.path)"
            >
              {{ item.name }}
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

/* 顶部导航栏样式 */
.app-header {
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  z-index: 1000;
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
}

.header-right {
  display: flex;
  align-items: center;
}

.nav-menu {
  display: flex;
  gap: 0;
}

.nav-item {
  padding: 12px 24px;
  color: #606266;
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.3s ease;
  border-bottom: 3px solid transparent;
  position: relative;
}

.nav-item:hover {
  color: #409eff;
  background: #f0f9ff;
}

.nav-item.active {
  color: #409eff;
  border-bottom-color: #409eff;
  background: #f0f9ff;
}

/* 主要内容区域 */
.app-content {
  flex: 1;
  overflow: hidden;
}
</style>
