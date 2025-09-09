<template>
  <div class="statistics-panel" :class="{ 'panel-expanded': isExpanded }">
    <!-- 面板切换按钮 -->
    <div class="panel-toggle" @click="togglePanel">
      <el-icon :class="{ 'rotated': isExpanded }">
        <ArrowLeft />
      </el-icon>
    </div>

    <!-- 面板内容 -->
    <div class="panel-content" v-show="isExpanded">
      <div class="panel-header">
        <h3>项目统计</h3>
        <el-button size="small" text @click="refreshStats">
          <el-icon><Refresh /></el-icon>
        </el-button>
      </div>

      <div class="stats-grid">
        <!-- 基础统计 -->
        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><DataBoard /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.totalNodes }}</div>
            <div class="stat-label">总节点数</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><Money /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">¥{{ formatAmount(stats.totalAmount) }}</div>
            <div class="stat-label">总金额</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><TrendCharts /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.maxDepth }}</div>
            <div class="stat-label">最大深度</div>
          </div>
        </div>

        <div class="stat-card">
          <div class="stat-icon">
            <el-icon><PieChart /></el-icon>
          </div>
          <div class="stat-info">
            <div class="stat-value">{{ stats.avgPercentage }}%</div>
            <div class="stat-label">平均占比</div>
          </div>
        </div>
      </div>

      <!-- 层级分布 -->
      <div class="section">
        <h4>层级分布</h4>
        <div class="level-distribution">
          <div
            v-for="(count, level) in stats.levelDistribution"
            :key="level"
            class="level-item"
          >
            <div class="level-label">第{{ level }}层</div>
            <div class="level-bar">
              <div
                class="level-fill"
                :style="{
                  width: `${(count / stats.maxLevelCount) * 100}%`,
                  backgroundColor: getLevelColor(level)
                }"
              ></div>
            </div>
            <div class="level-count">{{ count }}</div>
          </div>
        </div>
      </div>

      <!-- 金额分布 -->
      <div class="section">
        <h4>金额分布</h4>
        <div class="amount-distribution">
          <div class="amount-item">
            <div class="amount-label">根节点</div>
            <div class="amount-value">¥{{ formatAmount(stats.rootAmount) }}</div>
            <div class="amount-percentage">{{ getRootPercentage() }}%</div>
          </div>
          <div class="amount-item">
            <div class="amount-label">子节点</div>
            <div class="amount-value">¥{{ formatAmount(stats.childAmount) }}</div>
            <div class="amount-percentage">{{ getChildPercentage() }}%</div>
          </div>
        </div>
      </div>

      <!-- 最近更新 -->
      <div class="section">
        <h4>最近更新</h4>
        <div class="recent-updates">
          <div
            v-for="update in stats.recentUpdates"
            :key="update.id"
            class="update-item"
          >
            <div class="update-icon">
              <el-icon><Edit /></el-icon>
            </div>
            <div class="update-info">
              <div class="update-node">{{ update.label }}</div>
              <div class="update-time">{{ formatTime(update.updatedAt) }}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import {
  ArrowLeft, Refresh, DataBoard, Money, TrendCharts, PieChart, Edit
} from '@element-plus/icons-vue'

const props = defineProps({
  treeData: {
    type: Object,
    required: true
  }
})

const isExpanded = ref(false)

// 统计数据
const stats = computed(() => {
  if (!props.treeData || !props.treeData.id) {
    return getDefaultStats()
  }

  const data = props.treeData.type === 'virtual-root' ? props.treeData.children : [props.treeData]

  let totalNodes = 0
  let totalAmount = 0
  let rootAmount = 0
  let childAmount = 0
  let maxDepth = 0
  let levelDistribution = {}
  let recentUpdates = []

  const analyzeNode = (node, level = 0) => {
    totalNodes++
    maxDepth = Math.max(maxDepth, level)

    // 统计层级分布
    levelDistribution[level] = (levelDistribution[level] || 0) + 1

    // 统计金额
    if (node.amount) {
      totalAmount += node.amount
      if (node.type === 'root') {
        rootAmount += node.amount
      } else {
        childAmount += node.amount
      }
    }

    // 收集最近更新
    if (node.metadata?.updatedAt) {
      recentUpdates.push({
        id: node.id,
        label: node.label,
        updatedAt: node.metadata.updatedAt
      })
    }

    // 递归处理子节点
    if (node.children) {
      node.children.forEach(child => analyzeNode(child, level + 1))
    }
  }

  data.forEach(node => analyzeNode(node))

  // 计算平均占比
  const normalNodes = []
  const findNormalNodes = (node) => {
    if (node.type === 'normal' && node.percentage) {
      normalNodes.push(node.percentage)
    }
    if (node.children) {
      node.children.forEach(child => findNormalNodes(child))
    }
  }
  data.forEach(node => findNormalNodes(node))

  const avgPercentage = normalNodes.length > 0
    ? Math.round(normalNodes.reduce((sum, p) => sum + p, 0) / normalNodes.length)
    : 0

  // 排序最近更新
  recentUpdates.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
  recentUpdates = recentUpdates.slice(0, 5)

  return {
    totalNodes,
    totalAmount,
    rootAmount,
    childAmount,
    maxDepth,
    levelDistribution,
    avgPercentage,
    recentUpdates,
    maxLevelCount: Math.max(...Object.values(levelDistribution))
  }
})

// 默认统计数据
const getDefaultStats = () => ({
  totalNodes: 0,
  totalAmount: 0,
  rootAmount: 0,
  childAmount: 0,
  maxDepth: 0,
  levelDistribution: {},
  avgPercentage: 0,
  recentUpdates: [],
  maxLevelCount: 0
})

// 切换面板
const togglePanel = () => {
  isExpanded.value = !isExpanded.value
}

// 刷新统计
const refreshStats = () => {
  // 触发重新计算
  console.log('刷新统计数据')
}

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 格式化时间
const formatTime = (timeString) => {
  const date = new Date(timeString)
  const now = new Date()
  const diff = now - date

  if (diff < 60000) return '刚刚'
  if (diff < 3600000) return `${Math.floor(diff / 60000)}分钟前`
  if (diff < 86400000) return `${Math.floor(diff / 3600000)}小时前`
  return date.toLocaleDateString('zh-CN')
}

// 获取层级颜色
const getLevelColor = (level) => {
  const colors = [
    '#409eff', '#67c23a', '#e6a23c', '#f56c6c',
    '#909399', '#c71585', '#ff4500', '#ffd700'
  ]
  return colors[level % colors.length]
}

// 计算根节点百分比
const getRootPercentage = () => {
  if (stats.value.totalAmount === 0) return 0
  return Math.round((stats.value.rootAmount / stats.value.totalAmount) * 100)
}

// 计算子节点百分比
const getChildPercentage = () => {
  if (stats.value.totalAmount === 0) return 0
  return Math.round((stats.value.childAmount / stats.value.totalAmount) * 100)
}
</script>

<style scoped>
.statistics-panel {
  position: fixed;
  right: 0;
  top: 50%;
  transform: translateY(-50%);
  width: 300px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border: 1px solid rgba(255, 255, 255, 0.2);
  border-radius: 12px 0 0 12px;
  box-shadow: -4px 0 20px rgba(0, 0, 0, 0.1);
  z-index: 1000;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.statistics-panel.panel-expanded {
  transform: translateY(-50%) translateX(0);
}

.statistics-panel:not(.panel-expanded) {
  transform: translateY(-50%) translateX(calc(100% - 40px));
}

.panel-toggle {
  position: absolute;
  left: -20px;
  top: 50%;
  transform: translateY(-50%);
  width: 40px;
  height: 40px;
  background: #409eff;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
  transition: all 0.3s ease;
}

.panel-toggle:hover {
  background: #337ecc;
  transform: translateY(-50%) scale(1.1);
}

.panel-toggle .el-icon {
  color: white;
  font-size: 16px;
  transition: transform 0.3s ease;
}

.panel-toggle .el-icon.rotated {
  transform: rotate(180deg);
}

.panel-content {
  padding: 20px;
  height: 100%;
  overflow-y: auto;
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 1px solid #e4e7ed;
}

.panel-header h3 {
  margin: 0;
  color: #303133;
  font-size: 18px;
  font-weight: 600;
}

.stats-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  margin-bottom: 24px;
}

.stat-card {
  background: #f8f9fa;
  border-radius: 8px;
  padding: 12px;
  display: flex;
  align-items: center;
  gap: 12px;
  transition: all 0.3s ease;
}

.stat-card:hover {
  background: #e9ecef;
  transform: translateY(-2px);
}

.stat-icon {
  width: 32px;
  height: 32px;
  background: #409eff;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: white;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  margin-top: 2px;
}

.section {
  margin-bottom: 24px;
}

.section h4 {
  margin: 0 0 12px 0;
  color: #303133;
  font-size: 14px;
  font-weight: 600;
}

.level-distribution {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.level-item {
  display: flex;
  align-items: center;
  gap: 8px;
}

.level-label {
  font-size: 12px;
  color: #606266;
  min-width: 50px;
}

.level-bar {
  flex: 1;
  height: 8px;
  background: #f0f0f0;
  border-radius: 4px;
  overflow: hidden;
}

.level-fill {
  height: 100%;
  transition: width 0.3s ease;
}

.level-count {
  font-size: 12px;
  color: #909399;
  min-width: 20px;
  text-align: right;
}

.amount-distribution {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.amount-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 8px 0;
  border-bottom: 1px solid #f0f0f0;
}

.amount-item:last-child {
  border-bottom: none;
}

.amount-label {
  font-size: 13px;
  color: #606266;
}

.amount-value {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
}

.amount-percentage {
  font-size: 12px;
  color: #909399;
}

.recent-updates {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.update-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 6px 0;
}

.update-icon {
  width: 20px;
  height: 20px;
  background: #f0f9ff;
  border-radius: 4px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #409eff;
  font-size: 12px;
}

.update-info {
  flex: 1;
}

.update-node {
  font-size: 13px;
  color: #303133;
  line-height: 1.2;
}

.update-time {
  font-size: 11px;
  color: #909399;
  margin-top: 2px;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .statistics-panel {
    width: 250px;
  }

  .stats-grid {
    grid-template-columns: 1fr;
  }

  .panel-content {
    padding: 16px;
  }
}

/* 暗色主题支持 */
@media (prefers-color-scheme: dark) {
  .statistics-panel {
    background: rgba(44, 44, 44, 0.95);
    border-color: rgba(255, 255, 255, 0.1);
  }

  .panel-header h3 {
    color: #fff;
  }

  .stat-card {
    background: #2c2c2c;
  }

  .stat-card:hover {
    background: #404040;
  }

  .stat-value {
    color: #fff;
  }

  .section h4 {
    color: #fff;
  }

  .level-label,
  .amount-label,
  .update-node {
    color: #c0c4cc;
  }
}
</style>
