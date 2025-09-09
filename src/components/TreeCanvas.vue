<template>
  <div class="tree-canvas" ref="canvasRef">
    <!-- 画布工具栏 -->
    <div class="canvas-toolbar" v-if="showToolbar">
      <div class="toolbar-left">
        <el-button-group>
          <el-button
            size="small"
            :type="layoutType === 'vertical' ? 'primary' : 'default'"
            @click="setLayoutType('vertical')"
          >
            <el-icon><Sort /></el-icon>
            垂直布局
          </el-button>
          <el-button
            size="small"
            :type="layoutType === 'horizontal' ? 'primary' : 'default'"
            @click="setLayoutType('horizontal')"
          >
            <el-icon><Sort /></el-icon>
            水平布局
          </el-button>
        </el-button-group>

        <el-button-group>
          <el-button
            size="small"
            :type="showMetadata ? 'primary' : 'default'"
            @click="toggleMetadata"
          >
            <el-icon><InfoFilled /></el-icon>
            元数据
          </el-button>
          <el-button
            size="small"
            :type="autoLayout ? 'primary' : 'default'"
            @click="toggleAutoLayout"
          >
            <el-icon><Setting /></el-icon>
            自动布局
          </el-button>
        </el-button-group>
      </div>

      <div class="toolbar-right">
        <el-button-group>
          <el-button size="small" @click="zoomOut">
            <el-icon><ZoomOut /></el-icon>
          </el-button>
          <el-button size="small" @click="resetZoom">
            <el-icon><Refresh /></el-icon>
          </el-button>
          <el-button size="small" @click="zoomIn">
            <el-icon><ZoomIn /></el-icon>
          </el-button>
        </el-button-group>

        <span class="zoom-level">{{ Math.round(zoomLevel * 100) }}%</span>
      </div>
    </div>

    <!-- 树形结构容器 -->
    <div
      class="tree-container"
      :class="[
        `layout-${layoutType}`,
        { 'auto-layout': autoLayout }
      ]"
      :style="{
        transform: `scale(${zoomLevel})`,
        transformOrigin: 'center center'
      }"
    >
      <!-- 调试信息 -->
      <div v-if="false" style="position: absolute; top: 10px; left: 10px; background: rgba(0,0,0,0.8); color: white; padding: 10px; z-index: 1000; font-size: 12px;">
        <div>hasData: {{ hasData }}</div>
        <div>treeData.id: {{ treeData?.id }}</div>
        <div>treeData.children: {{ treeData?.children?.length }}</div>
        <div>treeData type: {{ typeof treeData }}</div>
      </div>

      <!-- 优化的树形结构渲染 -->
      <div v-if="hasData" class="custom-tree">
        <!-- 根节点 -->
        <div class="tree-node root-node"
             :class="{ 'node-selected': selectedNode?.id === treeData.id }"
             @click="handleNodeClick(treeData)"
             @mouseenter="hoveredNode = treeData.id"
             @mouseleave="hoveredNode = null">
          <div class="node-content">
            <div class="node-title">{{ treeData.label }}</div>
            <div class="node-amount">¥{{ formatAmount(treeData.amount) }}</div>
            <div class="node-type">根节点</div>
          </div>

          <!-- 操作按钮 -->
          <div class="node-actions" v-show="hoveredNode === treeData.id || selectedNode?.id === treeData.id">
            <el-tooltip content="编辑节点" placement="top">
              <el-button size="small" type="primary" circle @click.stop="handleEditNode(treeData)">
                <el-icon><Edit /></el-icon>
              </el-button>
            </el-tooltip>
            <el-tooltip content="添加子节点" placement="top">
              <el-button size="small" type="success" circle @click.stop="handleAddChild(treeData)">
                <el-icon><Plus /></el-icon>
              </el-button>
            </el-tooltip>
          </div>
        </div>

        <!-- 使用递归树节点组件渲染子节点 -->
        <div v-if="treeData.children && treeData.children.length > 0" class="children-section">
          <!-- 完整的连接线系统 -->
          <div class="connector-system">
            <!-- 从根节点向下的垂直连接线 -->
            <div class="vertical-connector"></div>

            <!-- 水平连接线（如果有多个子节点） -->
            <div v-if="treeData.children.length > 1" class="horizontal-connector"></div>

            <!-- 从水平线到每个子节点的垂直连接线 -->
            <div v-for="(child, index) in treeData.children"
                 :key="`connector-${child.id}`"
                 class="child-connector"
                 :style="{ '--child-index': index, '--total-children': treeData.children.length }">
              <div class="child-vertical-line"></div>
            </div>
          </div>

          <!-- 子节点容器 -->
          <div class="children-container">
            <TreeNode
              v-for="child in treeData.children"
              :key="child.id"
              :node="child"
              :level="1"
              :selected-node="selectedNode"
              :hovered-node="hoveredNode"
              @node-click="handleNodeClick"
              @edit-node="handleEditNode"
              @add-child="handleAddChild"
              @delete-node="handleDeleteNode"
            />
          </div>
        </div>
      </div>

      <!-- 空状态 -->
      <div v-else class="empty-state">
        <el-icon size="64" color="#c0c4cc"><Document /></el-icon>
        <p>暂无项目结构</p>
        <p class="empty-hint">请先创建项目根节点</p>
      </div>
    </div>

    <!-- 画布网格背景 -->
    <div class="canvas-grid" v-if="showGrid"></div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted, watch } from 'vue'
import { ElMessage } from 'element-plus'
import {
  Sort, InfoFilled, Setting, ZoomOut, ZoomIn, Refresh, Document, Edit, Plus, Delete
} from '@element-plus/icons-vue'
import TreeNode from './TreeNode.vue'
import Vue3TreeOrg from 'vue3-tree-org'
import 'vue3-tree-org/lib/vue3-tree-org.css'

const props = defineProps({
  treeData: {
    type: Object,
    required: true
  },
  defaultProps: {
    type: Object,
    default: () => ({
      id: 'id',
      pid: 'pid',
      label: 'label',
      children: 'children'
    })
  },
  customMenus: {
    type: Array,
    default: () => []
  },
  showToolbar: {
    type: Boolean,
    default: true
  },
  showGrid: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['node-click', 'node-edit', 'node-add-child', 'node-delete', 'node-select'])

// 响应式数据
const canvasRef = ref(null)
const layoutType = ref('vertical')
const showMetadata = ref(false)
const autoLayout = ref(true)
const zoomLevel = ref(1)
const selectedNode = ref(null)
const hoveredNode = ref(null)

// 计算属性
const hasData = computed(() => {
  console.log('TreeCanvas hasData computed:', {
    treeData: props.treeData,
    hasId: !!props.treeData?.id,
    isVirtualRoot: props.treeData?.id === 'virtual-root',
    childrenLength: props.treeData?.children?.length
  })

  if (!props.treeData || !props.treeData.id) return false

  // 如果是虚拟根节点，检查是否有子节点
  if (props.treeData.id === 'virtual-root') {
    return props.treeData.children && props.treeData.children.length > 0
  }

  // 如果是普通根节点，直接返回true
  return true
})

// 设置布局类型
const setLayoutType = (type) => {
  layoutType.value = type
  ElMessage.success(`已切换到${type === 'vertical' ? '垂直' : '水平'}布局`)
}

// 切换元数据显示
const toggleMetadata = () => {
  showMetadata.value = !showMetadata.value
}

// 切换自动布局
const toggleAutoLayout = () => {
  autoLayout.value = !autoLayout.value
  ElMessage.success(`自动布局已${autoLayout.value ? '开启' : '关闭'}`)
}

// 缩放控制
const zoomIn = () => {
  zoomLevel.value = Math.min(zoomLevel.value + 0.1, 2)
}

const zoomOut = () => {
  zoomLevel.value = Math.max(zoomLevel.value - 0.1, 0.3)
}

const resetZoom = () => {
  zoomLevel.value = 1
}

// 节点事件处理
const handleNodeClick = (node) => {
  selectedNode.value = node
  emit('node-click', null, node)
}

const handleContextMenu = (event, node, command) => {
  switch (command) {
    case 'edit':
      handleEditNode(node)
      break
    case 'add':
      handleAddChild(node)
      break
    case 'delete':
      handleDeleteNode(node)
      break
  }
}

const handleNodeDrag = (event, node) => {
  console.log('拖拽节点:', node)
}

const handleEditNode = (node) => {
  emit('node-edit', node)
}

const handleAddChild = (node) => {
  emit('node-add-child', node)
}

const handleDeleteNode = (node) => {
  emit('node-delete', node)
}

const handleSelectNode = (node) => {
  selectedNode.value = node
  emit('node-select', node)
}

// 键盘快捷键
const handleKeydown = (event) => {
  if (event.ctrlKey || event.metaKey) {
    switch (event.key) {
      case '=':
      case '+':
        event.preventDefault()
        zoomIn()
        break
      case '-':
        event.preventDefault()
        zoomOut()
        break
      case '0':
        event.preventDefault()
        resetZoom()
        break
    }
  }
}

// 鼠标滚轮缩放
const handleWheel = (event) => {
  if (event.ctrlKey || event.metaKey) {
    event.preventDefault()
    const delta = event.deltaY > 0 ? -0.1 : 0.1
    zoomLevel.value = Math.max(0.3, Math.min(2, zoomLevel.value + delta))
  }
}

// 生命周期
onMounted(() => {
  document.addEventListener('keydown', handleKeydown)
  if (canvasRef.value) {
    canvasRef.value.addEventListener('wheel', handleWheel, { passive: false })
  }
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
  if (canvasRef.value) {
    canvasRef.value.removeEventListener('wheel', handleWheel)
  }
})

// 监听数据变化，自动调整布局
watch(() => props.treeData, () => {
  if (autoLayout.value) {
    // 根据节点数量自动选择最佳布局
    const nodeCount = countNodes(props.treeData)
    if (nodeCount > 10) {
      layoutType.value = 'horizontal'
    } else {
      layoutType.value = 'vertical'
    }
  }
}, { deep: true })

// 计算节点数量
const countNodes = (node) => {
  if (!node) return 0
  let count = 1
  if (node.children) {
    node.children.forEach(child => {
      count += countNodes(child)
    })
  }
  return count
}

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}
</script>

<style scoped>
.tree-canvas {
  position: relative;
  width: 100%;
  height: 100%;
  background: #f8f9fa;
  overflow: hidden;
}

.canvas-toolbar {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(10px);
  border-bottom: 1px solid #e4e7ed;
  padding: 8px 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.toolbar-left,
.toolbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.zoom-level {
  font-size: 12px;
  color: #606266;
  font-weight: 500;
  min-width: 40px;
  text-align: center;
}

.tree-container {
  width: 100%;
  height: 100%;
  padding: 20px;
  transition: transform 0.3s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: auto;
  position: relative;
}

.layout-vertical {
  flex-direction: column;
}

.layout-horizontal {
  flex-direction: row;
}

.auto-layout {
  transition: all 0.3s ease;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
  color: #c0c4cc;
  font-size: 16px;
}

.empty-state p {
  margin: 8px 0 0 0;
}

.empty-hint {
  font-size: 14px;
  color: #909399;
}

.canvas-grid {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-image:
    linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px),
    linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px);
  background-size: 20px 20px;
  pointer-events: none;
  opacity: 0.3;
}

/* 响应式设计 */
@media (max-width: 768px) {
  .canvas-toolbar {
    padding: 6px 12px;
  }

  .toolbar-left,
  .toolbar-right {
    gap: 8px;
  }

  .tree-container {
    padding: 12px;
  }
}

/* 自定义树形结构样式 */
.custom-tree {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 20px;
  padding: 20px;
}

.tree-node {
  background: #fff;
  border-radius: 12px;
  padding: 20px;
  min-width: 200px;
  max-width: 280px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  cursor: pointer;
  position: relative;
  overflow: hidden;
}

.tree-node::before {
  content: '';
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  background: linear-gradient(90deg, #409eff, transparent);
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tree-node:hover::before,
.tree-node.node-selected::before {
  opacity: 1;
}

.tree-node:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 25px rgba(64, 158, 255, 0.2);
}

.tree-node.node-selected {
  border-color: #409eff;
  box-shadow: 0 6px 20px rgba(64, 158, 255, 0.3);
}

.root-node {
  border: 3px solid #409eff;
}

.child-node {
  border: 2px solid #67c23a;
}

.child-node::before {
  background: linear-gradient(90deg, #67c23a, transparent);
}

.child-node:hover {
  box-shadow: 0 8px 25px rgba(103, 194, 58, 0.2);
}

.child-node.node-selected {
  border-color: #67c23a;
  box-shadow: 0 6px 20px rgba(103, 194, 58, 0.3);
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

.root-node .node-title {
  font-size: 18px;
  color: #409eff;
}

.node-amount {
  font-size: 14px;
  font-weight: 600;
  color: #67c23a;
  margin-bottom: 4px;
}

.node-type {
  font-size: 12px;
  color: #909399;
}

.node-info {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-top: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: 12px;
}

.info-label {
  color: #909399;
  font-weight: 500;
}

.info-value {
  font-weight: 600;
}

.info-value.amount {
  color: #67c23a;
}

.info-value.percentage {
  color: #409eff;
}

.node-actions {
  display: flex;
  justify-content: center;
  gap: 8px;
  margin-top: 12px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tree-node:hover .node-actions,
.tree-node.node-selected .node-actions {
  opacity: 1;
}

.node-actions .el-button {
  width: 28px;
  height: 28px;
  padding: 0;
}

.connector-line {
  width: 2px;
  height: 20px;
  background: linear-gradient(to bottom, #409eff, #e4e7ed);
  margin: 0 auto;
}

/* 完整连接线系统样式 */
.connector-system {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  margin: 10px 0;
  width: 100%;
}

/* 从父节点向下的垂直连接线 */
.vertical-connector {
  width: 2px;
  height: 20px;
  background: #409eff;
  border-radius: 1px;
}

/* 水平连接线 */
.horizontal-connector {
  width: calc(100% - 40px);
  height: 2px;
  background: #409eff;
  position: relative;
  border-radius: 1px;
}

/* 子节点连接器容器 */
.child-connector {
  position: absolute;
  top: 0;
  height: 20px;
}

/* 计算每个子节点连接器的位置 */
.child-connector:nth-child(3) { /* 第一个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.25 - 1px);
}

.child-connector:nth-child(4) { /* 第二个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.75 - 1px);
}

.child-connector:nth-child(5) { /* 第三个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.5 - 1px);
}

.child-connector:nth-child(6) { /* 第四个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.125 - 1px);
}

.child-connector:nth-child(7) { /* 第五个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.375 - 1px);
}

.child-connector:nth-child(8) { /* 第六个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.625 - 1px);
}

.child-connector:nth-child(9) { /* 第七个子节点连接器 */
  left: calc(20px + (100% - 40px) * 0.875 - 1px);
}

/* 从水平线到子节点的垂直连接线 */
.child-vertical-line {
  width: 2px;
  height: 20px;
  background: #409eff;
  border-radius: 1px;
}

/* 子节点区域 - 基础样式 */
.children-section {
  margin-top: 20px;
}

/* 子节点容器 - 横向排列 */
.children-container {
  display: flex;
  flex-direction: row;
  justify-content: center;
  align-items: flex-start;
  gap: 20px;
  flex-wrap: wrap;
  margin-top: 20px;
}

/* 连接线动画效果 */
.vertical-connector,
.horizontal-connector,
.child-vertical-line {
  transition: all 0.3s ease;
}

.tree-node:hover ~ .children-section .vertical-connector,
.tree-node:hover ~ .children-section .horizontal-connector {
  background: #67c23a;
  box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
}

.child-connector:hover .child-vertical-line {
  background: #67c23a;
  box-shadow: 0 2px 4px rgba(103, 194, 58, 0.3);
}


/* 暗色主题支持 */
@media (prefers-color-scheme: dark) {
  .tree-canvas {
    background: #1a1a1a;
  }

  .canvas-toolbar {
    background: rgba(44, 44, 44, 0.95);
    border-bottom-color: #404040;
  }

  .zoom-level {
    color: #c0c4cc;
  }

  .canvas-grid {
    background-image:
      linear-gradient(rgba(255, 255, 255, 0.1) 1px, transparent 1px),
      linear-gradient(90deg, rgba(255, 255, 255, 0.1) 1px, transparent 1px);
  }

  .tree-node {
    background: #2c2c2c;
    color: #fff;
  }

  .node-title {
    color: #fff;
  }

  .info-value {
    color: #fff;
  }
}
</style>
