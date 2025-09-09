<template>
  <div class="floating-action-group" :class="{ expanded: isExpanded }">
    <!-- 子按钮组 -->
    <div class="sub-buttons" v-show="isExpanded">
      <div
        v-for="(action, index) in actions"
        :key="action.key"
        class="sub-button"
        :style="{
          transform: `translateY(-${(index + 1) * 60}px) rotate(${isExpanded ? 0 : 180}deg)`,
          opacity: isExpanded ? 1 : 0
        }"
        @click="handleAction(action)"
      >
        <el-tooltip
          :content="action.tooltip"
          placement="left"
          :show-after="300"
        >
          <el-button
            :type="action.type"
            :icon="action.icon"
            circle
            size="large"
            class="action-button"
          />
        </el-tooltip>
      </div>
    </div>

    <!-- 主按钮 -->
    <div class="main-button" @click="toggleExpanded">
      <el-button
        type="primary"
        circle
        size="large"
        class="fab-button"
      >
        <el-icon :class="{ rotated: isExpanded }">
          <Plus />
        </el-icon>
      </el-button>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus, Download, Upload, Refresh } from '@element-plus/icons-vue'

const props = defineProps({
  onExport: Function,
  onImport: Function,
  onReset: Function
})

const emit = defineEmits(['export', 'import', 'reset'])

const isExpanded = ref(false)
const hideTimer = ref(null)

// 操作按钮配置
const actions = [
  {
    key: 'export',
    icon: Download,
    type: 'success',
    tooltip: '导出数据 (Ctrl+E)',
    action: 'export'
  },
  {
    key: 'import',
    icon: Upload,
    type: 'warning',
    tooltip: '导入数据 (Ctrl+I)',
    action: 'import'
  },
  {
    key: 'reset',
    icon: Refresh,
    type: 'danger',
    tooltip: '重置数据 (Ctrl+R)',
    action: 'reset'
  }
]

// 切换展开状态
const toggleExpanded = () => {
  isExpanded.value = !isExpanded.value
  if (isExpanded.value) {
    clearHideTimer()
  }
}

// 处理操作
const handleAction = (action) => {
  emit(action.action)
  isExpanded.value = false
}

// 清除隐藏定时器
const clearHideTimer = () => {
  if (hideTimer.value) {
    clearTimeout(hideTimer.value)
    hideTimer.value = null
  }
}

// 设置隐藏定时器
const setHideTimer = () => {
  clearHideTimer()
  hideTimer.value = setTimeout(() => {
    isExpanded.value = false
  }, 3000)
}

// 鼠标事件处理
const handleMouseEnter = () => {
  clearHideTimer()
}

const handleMouseLeave = () => {
  if (isExpanded.value) {
    setHideTimer()
  }
}

// 键盘快捷键
const handleKeydown = (event) => {
  if (event.ctrlKey || event.metaKey) {
    switch (event.key.toLowerCase()) {
      case 'e':
        event.preventDefault()
        emit('export')
        break
      case 'i':
        event.preventDefault()
        emit('import')
        break
      case 'r':
        event.preventDefault()
        emit('reset')
        break
    }
  }
}

onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  clearHideTimer()
})
</script>

<style scoped>
.floating-action-group {
  position: fixed;
  bottom: 30px;
  right: 30px;
  z-index: 1000;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
}

.sub-buttons {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.sub-button {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  transform-origin: center;
}

.action-button {
  width: 48px;
  height: 48px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transition: all 0.3s ease;
}

.action-button:hover {
  transform: scale(1.1);
  box-shadow: 0 6px 20px rgba(0, 0, 0, 0.2);
}

.main-button {
  position: relative;
}

.fab-button {
  width: 56px;
  height: 56px;
  background: linear-gradient(135deg, #409eff, #67c23a);
  border: none;
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.fab-button:hover {
  transform: scale(1.05);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.4);
}

.fab-button:active {
  transform: scale(0.95);
}

.fab-button .el-icon {
  font-size: 20px;
  transition: transform 0.3s ease;
}

.fab-button .el-icon.rotated {
  transform: rotate(45deg);
}

/* 展开动画 */
.floating-action-group.expanded .sub-button {
  animation: slideInUp 0.3s ease forwards;
}

@keyframes slideInUp {
  from {
    opacity: 0;
    transform: translateY(20px) scale(0.8);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

/* 响应式设计 */
@media (max-width: 768px) {
  .floating-action-group {
    bottom: 20px;
    right: 20px;
  }

  .fab-button {
    width: 48px;
    height: 48px;
  }

  .action-button {
    width: 40px;
    height: 40px;
  }
}

/* 暗色主题支持 */
@media (prefers-color-scheme: dark) {
  .fab-button {
    background: linear-gradient(135deg, #409eff, #67c23a);
  }

  .action-button {
    box-shadow: 0 4px 12px rgba(0, 0, 0, 0.3);
  }
}
</style>
