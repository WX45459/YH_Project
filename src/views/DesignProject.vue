<template>
  <div class="design-project">
    <div class="design-header">
      <div class="header-left">
        <h2>设计项目</h2>
        <div class="project-info" v-if="currentProject">
          <span class="project-name">{{ currentProject.name }}</span>
          <span class="project-amount">¥{{ formatAmount(currentProject.amount) }}</span>
        </div>
      </div>

      <div class="header-center">
        <div class="project-stats" v-if="currentProject">
          <div class="stat-item">
            <span class="stat-label">项目金额</span>
            <span class="stat-value">¥{{ formatAmount(currentProject.amount) }}</span>
          </div>
          <div class="stat-item">
            <span class="stat-label">节点数量</span>
            <span class="stat-value">{{ nodeCount }}</span>
          </div>
        </div>
      </div>
    </div>

    <div class="design-content">
      <TreeCanvas
        :tree-data="treeData"
        :default-props="defaultProps"
        :custom-menus="customMenus"
        :show-toolbar="true"
        :show-grid="false"
        @node-click="handleNodeClick"
        @node-edit="editNode"
        @node-add-child="addChildNode"
        @node-delete="deleteNode"
        @node-select="handleNodeSelect"
      />
    </div>

    <!-- 浮动操作按钮组 -->
    <FloatingActionGroup
      @export="exportData"
      @import="handleImport"
      @reset="resetData"
    />

    <!-- 统计面板 -->
    <StatisticsPanel :tree-data="treeData" />

    <!-- 节点编辑弹窗 -->
    <NodeEditModal
      v-model:visible="editModalVisible"
      :node-data="currentNode"
      :is-edit="isEditMode"
      :is-root-node="isRootNode"
      @save="handleSaveNode"
      @cancel="handleCancelEdit"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted, computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Download, Upload, Refresh, Document } from '@element-plus/icons-vue'
import NodeEditModal from '../components/NodeEditModal.vue'
import FloatingActionGroup from '../components/FloatingActionGroup.vue'
import TreeCanvas from '../components/TreeCanvas.vue'
import StatisticsPanel from '../components/StatisticsPanel.vue'
import { useOrgChart } from '../composables/useOrgChart'

const router = useRouter()

const {
  treeData,
  defaultProps,
  customMenus,
  addNode,
  updateNode,
  deleteNode: removeNode,
  loadData,
  resetData: resetChartData,
  exportData: exportChartData,
  importData: importChartData
} = useOrgChart()

// 当前项目信息
const currentProject = ref(null)

// 弹窗控制
const editModalVisible = ref(false)
const currentNode = ref(null)
const isEditMode = ref(false)
const isRootNode = ref(false)

// 计算是否有根节点
const hasRootNode = computed(() => {
  return treeData.value && treeData.value.id && treeData.value.children && treeData.value.children.length > 0
})

// 计算节点数量
const nodeCount = computed(() => {
  if (!treeData.value || !treeData.value.children) return 0

  const countNodes = (nodes) => {
    let count = 0
    nodes.forEach(node => {
      count++
      if (node.children && node.children.length > 0) {
        count += countNodes(node.children)
      }
    })
    return count
  }

  return countNodes(treeData.value.children)
})

// 加载当前项目
const loadCurrentProject = () => {
  const saved = localStorage.getItem('current-project')
  if (saved) {
    currentProject.value = JSON.parse(saved)
  } else {
    ElMessage.warning('未找到项目信息，返回项目总览')
    router.push('/')
  }
}

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 添加根节点
const addRootNode = () => {
  currentNode.value = {
    id: Date.now(),
    label: currentProject.value?.name || '',
    amount: currentProject.value?.amount || null,
    color: '#409eff'
  }
  isEditMode.value = false
  isRootNode.value = true
  editModalVisible.value = true
}

// 编辑节点
const editNode = (node) => {
  currentNode.value = { ...node }
  isEditMode.value = true
  isRootNode.value = node.id === treeData.value.id
  editModalVisible.value = true
}

// 删除节点
const deleteNode = async (node) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除节点 "${node.label}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    removeNode(node.id)
    ElMessage.success('删除成功')
  } catch {
    ElMessage.info('已取消删除')
  }
}

// 处理节点点击
const handleNodeClick = (event, node) => {
  console.log('点击节点:', node)
}

// 处理节点选择
const handleNodeSelect = (node) => {
  console.log('选择节点:', node)
}

// 添加子节点
const addChildNode = (parentNode) => {
  currentNode.value = {
    id: Date.now(),
    label: '',
    percentage: null,
    amount: null,
    color: '#409eff',
    parentId: parentNode.id
  }
  isEditMode.value = false
  isRootNode.value = false
  editModalVisible.value = true
}

// 保存节点
const handleSaveNode = (nodeData) => {
  if (isEditMode.value) {
    updateNode(nodeData)
    ElMessage.success('更新成功')
  } else {
    addNode(nodeData)
    ElMessage.success('添加成功')
  }
  editModalVisible.value = false
}

// 取消编辑
const handleCancelEdit = () => {
  editModalVisible.value = false
  currentNode.value = null
}

// 导出数据
const exportData = () => {
  exportChartData()
}

// 导入数据
const handleImport = () => {
  const input = document.createElement('input')
  input.type = 'file'
  input.accept = '.json'
  input.onchange = (e) => {
    const file = e.target.files[0]
    if (file) {
      importChartData(file)
    }
  }
  input.click()
}

// 重置数据
const resetData = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要重置所有数据吗？此操作不可恢复！',
      '确认重置',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )

    resetChartData()
    ElMessage.success('数据已重置')
  } catch {
    ElMessage.info('已取消重置')
  }
}

onMounted(() => {
  console.log('DesignProject mounted')
  loadCurrentProject()
  loadData()

  console.log('DesignProject after loadData:', {
    treeData: treeData.value,
    hasRootNode: hasRootNode.value,
    currentProject: currentProject.value
  })

  // 如果没有根节点，自动创建根节点
  if (currentProject.value && !hasRootNode.value) {
    console.log('Creating root node automatically')
    const rootNodeData = {
      id: Date.now(),
      label: currentProject.value.name,
      amount: currentProject.value.amount,
      color: '#409eff'
    }
    addNode(rootNodeData)
  }
})
</script>

<style scoped>
.design-project {
  height: 100%;
  min-height: calc(100vh - 60px);
  display: flex;
  flex-direction: column;
  background: #f5f7fa;
}

.design-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.header-left h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.project-info {
  display: flex;
  gap: 20px;
  align-items: center;
}

.project-name {
  font-size: 16px;
  font-weight: 500;
  color: #303133;
}

.project-amount {
  font-size: 16px;
  font-weight: 600;
  color: #67c23a;
}

.header-center {
  flex: 1;
  display: flex;
  justify-content: center;
  align-items: center;
}

.project-stats {
  display: flex;
  gap: 32px;
  align-items: center;
}

.stat-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.stat-label {
  font-size: 12px;
  color: #909399;
  font-weight: 500;
}

.stat-value {
  font-size: 16px;
  color: #303133;
  font-weight: 600;
}

.design-content {
  flex: 1;
  overflow: hidden;
}

.org-chart-wrapper {
  height: 100%;
  position: relative;
  background: #f5f7fa;
  display: flex;
  align-items: center;
  justify-content: center;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #c0c4cc;
  font-size: 16px;
}

.empty-state p {
  margin-top: 16px;
  margin-bottom: 0;
}

/* 节点样式 */
.custom-node {
  background: #fff;
  border: 2px solid #e4e7ed;
  border-radius: 12px;
  padding: 16px;
  min-width: 200px;
  max-width: 250px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
}

.custom-node:hover {
  border-color: #409eff;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.2);
  transform: translateY(-2px);
}

.node-content {
  text-align: center;
  margin-bottom: 12px;
}

.node-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
  line-height: 1.4;
  word-break: break-word;
}

.node-percentage {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
  font-weight: 500;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.percentage-label {
  font-size: 12px;
  color: #909399;
}

.percentage-value {
  font-weight: 600;
  color: #409eff;
}

.node-amount {
  font-size: 13px;
  color: #606266;
  margin-bottom: 4px;
  font-weight: 500;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.amount-label {
  font-size: 12px;
  color: #909399;
}

.amount-value {
  font-weight: 600;
  color: #67c23a;
}

.node-description {
  font-size: 11px;
  color: #c0c4cc;
  margin-top: 6px;
  line-height: 1.3;
  max-height: 32px;
  overflow: hidden;
  text-overflow: ellipsis;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

.node-actions {
  display: flex;
  justify-content: center;
  gap: 6px;
  margin-top: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.custom-node:hover .node-actions {
  opacity: 1;
}

.node-actions .el-button {
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}
</style>
