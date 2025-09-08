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
        <div class="action-buttons">
          <el-button type="primary" @click="addRootNode">
            <el-icon><Plus /></el-icon>
            添加根节点
          </el-button>
          <el-button type="success" @click="exportData">
            <el-icon><Download /></el-icon>
            导出数据
          </el-button>
          <el-upload
            :show-file-list="false"
            :before-upload="importData"
            accept=".json"
            style="display: inline-block;"
          >
            <el-button type="warning">
              <el-icon><Upload /></el-icon>
              导入数据
            </el-button>
          </el-upload>
          <el-button type="danger" @click="resetData">
            <el-icon><Refresh /></el-icon>
            重置数据
          </el-button>
        </div>
      </div>
    </div>
    
    <div class="design-content">
      <div class="org-chart-wrapper">
        <vue3-tree-org
          v-if="hasRootNode"
          :data="treeData"
          :props="defaultProps"
          :collapsable="true"
          :draggable="true"
          :scalable="true"
          :define-menus="customMenus"
          @on-node-click="handleNodeClick"
          @on-contextmenu="handleContextMenu"
          @on-node-drag="handleNodeDrag"
        >
          <template #default="{ node }">
            <div v-if="node.id !== 'virtual-root'" class="custom-node" :style="{ borderColor: node.color }">
              <div class="node-content">
                <div class="node-title">{{ node.label }}</div>
                <!-- 根节点显示金额 -->
                <div class="node-amount" v-if="node.amount && !node.percentage">
                  <span class="amount-label">金额:</span>
                  <span class="amount-value">¥{{ formatAmount(node.amount) }}</span>
                </div>
                <!-- 普通节点显示百分比和金额 -->
                <div class="node-percentage" v-if="node.percentage">
                  <span class="percentage-label">占比:</span>
                  <span class="percentage-value">{{ node.percentage }}%</span>
                </div>
                <div class="node-amount" v-if="node.amount && node.percentage">
                  <span class="amount-label">金额:</span>
                  <span class="amount-value">¥{{ formatAmount(node.amount) }}</span>
                </div>
              </div>
              <div class="node-actions">
                <el-button size="small" type="primary" @click.stop="editNode(node)">
                  <el-icon><Edit /></el-icon>
                </el-button>
                <el-button size="small" type="success" @click.stop="addChildNode(node)">
                  <el-icon><Plus /></el-icon>
                </el-button>
                <el-button size="small" type="danger" @click.stop="deleteNode(node)">
                  <el-icon><Delete /></el-icon>
                </el-button>
              </div>
            </div>
          </template>
        </vue3-tree-org>
        
        <div v-else class="empty-state">
          <el-icon size="64" color="#c0c4cc"><Document /></el-icon>
          <p>暂无项目结构，请先添加根节点</p>
        </div>
      </div>
    </div>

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

// 处理右键菜单
const handleContextMenu = (event, node, command) => {
  console.log('右键菜单:', command, node)
  switch (command) {
    case 'edit':
      editNode(node)
      break
    case 'delete':
      deleteNode(node)
      break
    case 'add':
      addChildNode(node)
      break
  }
}

// 处理节点拖拽
const handleNodeDrag = (event, node) => {
  console.log('拖拽节点:', node)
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
const importData = (file) => {
  return importChartData(file)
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
  loadCurrentProject()
  loadData()
  
  // 如果没有根节点，自动创建根节点
  if (currentProject.value && !hasRootNode.value) {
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
  height: 100vh;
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

.action-buttons {
  display: flex;
  gap: 12px;
  align-items: center;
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
