<template>
  <div class="org-chart-container">
    <div class="org-chart-header">
      <h2>绩效统计</h2>
      <div class="org-chart-toolbar">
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
    
    <div class="org-chart-wrapper">
      <vue3-tree-org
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
          <div class="custom-node" :style="{ borderColor: node.color }">
            <div class="node-content">
              <div class="node-title">{{ node.label }}</div>
              <div class="node-percentage" v-if="node.percentage">
                <span class="percentage-label">占比:</span>
                <span class="percentage-value">{{ node.percentage }}%</span>
              </div>
              <div class="node-amount" v-if="node.amount">
                <span class="amount-label">金额:</span>
                <span class="amount-value">¥{{ formatAmount(node.amount) }}</span>
              </div>
              <div class="node-description" v-if="node.description">{{ node.description }}</div>
            </div>
            <div class="node-actions">
              <el-button size="small" type="primary" @click.stop="editNode(node)">
                <el-icon><Edit /></el-icon>
              </el-button>
              <el-button size="small" type="danger" @click.stop="deleteNode(node)">
                <el-icon><Delete /></el-icon>
              </el-button>
            </div>
          </div>
        </template>
      </vue3-tree-org>
    </div>

    <!-- 节点编辑弹窗 -->
    <NodeEditModal
      v-model:visible="editModalVisible"
      :node-data="currentNode"
      :is-edit="isEditMode"
      @save="handleSaveNode"
      @cancel="handleCancelEdit"
    />
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Edit, Delete, Download, Upload, Refresh } from '@element-plus/icons-vue'
import NodeEditModal from './NodeEditModal.vue'
import { useOrgChart } from '../composables/useOrgChart'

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

const editModalVisible = ref(false)
const currentNode = ref(null)
const isEditMode = ref(false)

// 加载示例数据
onMounted(() => {
  loadData()
})

// 添加根节点
const addRootNode = () => {
  currentNode.value = {
    id: Date.now(),
    label: '',
    percentage: null,
    amount: null,
    description: '',
    color: '#409eff',
    children: []
  }
  isEditMode.value = false
  editModalVisible.value = true
}

// 编辑节点
const editNode = (node) => {
  currentNode.value = { ...node }
  isEditMode.value = true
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
    description: '',
    color: '#409eff',
    parentId: parentNode.id
  }
  isEditMode.value = false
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

// 格式化金额显示
const formatAmount = (amount) => {
  if (!amount) return '0'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}
</script>

<style scoped>
.org-chart-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
}

.org-chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #fff;
  border-bottom: 1px solid #e4e7ed;
}

.org-chart-header h2 {
  margin: 0;
  color: #303133;
}

.org-chart-wrapper {
  flex: 1;
  overflow: hidden;
  background: #f5f7fa;
}

.custom-node {
  background: #fff;
  border: 2px solid #e4e7ed;
  border-radius: 8px;
  padding: 12px;
  min-width: 150px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
  transition: all 0.3s ease;
}

.custom-node:hover {
  border-color: #409eff;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.2);
}

.node-content {
  text-align: center;
  margin-bottom: 8px;
}

.node-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.node-position {
  font-size: 12px;
  color: #606266;
  margin-bottom: 2px;
}

.node-department {
  font-size: 12px;
  color: #909399;
}

.node-actions {
  display: flex;
  justify-content: center;
  gap: 4px;
}

.node-actions .el-button {
  padding: 4px 8px;
}
</style>
