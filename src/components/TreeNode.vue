<template>
  <div class="tree-node-wrapper" :class="`level-${level}`">
    <!-- 当前节点 -->
    <div class="tree-node"
         :class="{
           'root-node': isRootNode,
           'child-node': !isRootNode,
           'node-selected': selectedNode?.id === node.id
         }"
         @click="handleNodeClick"
         @mouseenter="handleMouseEnter"
         @mouseleave="handleMouseLeave">

      <div class="node-content">
        <div class="node-title">{{ node.label }}</div>
        <div v-if="isRootNode" class="node-amount">¥{{ formatAmount(node.amount) }}</div>
        <div v-if="isRootNode" class="node-type">根节点</div>

        <div v-if="!isRootNode" class="node-info">
          <div class="info-row">
            <span class="info-label">金额:</span>
            <span class="info-value amount">¥{{ formatAmount(node.amount) }}</span>
          </div>
          <div class="info-row">
            <span class="info-label">占比:</span>
            <span class="info-value percentage">{{ node.percentage }}%</span>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="node-actions" v-show="isHovered || selectedNode?.id === node.id">
        <el-tooltip content="编辑节点" placement="top">
          <el-button size="small" type="primary" circle @click.stop="handleEditNode">
            <el-icon><Edit /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip content="添加子节点" placement="top">
          <el-button size="small" type="success" circle @click.stop="handleAddChild">
            <el-icon><Plus /></el-icon>
          </el-button>
        </el-tooltip>
        <el-tooltip v-if="!isRootNode" content="删除节点" placement="top">
          <el-button size="small" type="danger" circle @click.stop="handleDeleteNode">
            <el-icon><Delete /></el-icon>
          </el-button>
        </el-tooltip>
      </div>
    </div>

    <!-- 子节点 -->
    <div v-if="hasChildren" class="children-section">
      <!-- 完整的连接线系统 -->
      <div class="connector-system">
        <!-- 从父节点向下的垂直连接线 -->
        <div class="vertical-connector"></div>

        <!-- 水平连接线（如果有多个子节点） -->
        <div v-if="node.children.length > 1" class="horizontal-connector"></div>

        <!-- 从水平线到每个子节点的垂直连接线 -->
        <div v-for="(child, index) in node.children"
             :key="`connector-${child.id}`"
             class="child-connector"
             :style="{ '--child-index': index, '--total-children': node.children.length }">
          <div class="child-vertical-line"></div>
        </div>
      </div>

      <!-- 子节点容器 -->
      <div class="children-container">
        <TreeNode
          v-for="child in node.children"
          :key="child.id"
          :node="child"
          :level="level + 1"
          :selected-node="selectedNode"
          :hovered-node="hoveredNode"
          @node-click="$emit('node-click', $event)"
          @edit-node="$emit('edit-node', $event)"
          @add-child="$emit('add-child', $event)"
          @delete-node="$emit('delete-node', $event)"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed, ref } from 'vue'
import { Edit, Plus, Delete } from '@element-plus/icons-vue'

// Props
const props = defineProps({
  node: {
    type: Object,
    required: true
  },
  level: {
    type: Number,
    default: 0
  },
  selectedNode: {
    type: Object,
    default: null
  },
  hoveredNode: {
    type: String,
    default: null
  }
})

// Emits
const emit = defineEmits(['node-click', 'edit-node', 'add-child', 'delete-node'])

// 本地状态
const isHovered = ref(false)

// 计算属性
const isRootNode = computed(() => props.level === 0)
const hasChildren = computed(() => props.node.children && props.node.children.length > 0)

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 事件处理
const handleNodeClick = () => {
  emit('node-click', props.node)
}

const handleMouseEnter = () => {
  isHovered.value = true
}

const handleMouseLeave = () => {
  isHovered.value = false
}

const handleEditNode = () => {
  emit('edit-node', props.node)
}

const handleAddChild = () => {
  emit('add-child', props.node)
}

const handleDeleteNode = () => {
  emit('delete-node', props.node)
}
</script>

<style scoped>
.tree-node-wrapper {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
}

/* 根节点样式 */
.root-node {
  background: linear-gradient(135deg, #f0f9ff 0%, #e0f2fe 100%);
  border: 2px solid #409eff;
  border-radius: 12px;
  padding: 16px 20px;
  min-width: 180px;
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.15);
  transition: all 0.3s ease;
  cursor: pointer;
}

.root-node:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(64, 158, 255, 0.25);
  border-color: #67c23a;
}

/* 子节点样式 */
.child-node {
  background: linear-gradient(135deg, #f0f9f0 0%, #e8f5e8 100%);
  border: 2px solid #67c23a;
  border-radius: 10px;
  padding: 12px 16px;
  min-width: 160px;
  box-shadow: 0 3px 8px rgba(103, 194, 58, 0.15);
  transition: all 0.3s ease;
  cursor: pointer;
}

.child-node:hover {
  transform: translateY(-1px);
  box-shadow: 0 6px 16px rgba(103, 194, 58, 0.25);
  border-color: #409eff;
}

/* 节点内容 */
.node-content {
  text-align: center;
}

.node-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 8px;
}

.node-amount {
  font-size: 18px;
  font-weight: 700;
  color: #67c23a;
  margin-bottom: 4px;
}

.node-type {
  font-size: 12px;
  color: #909399;
  background: rgba(64, 158, 255, 0.1);
  padding: 2px 8px;
  border-radius: 12px;
  display: inline-block;
}

.node-info {
  margin-top: 8px;
}

.info-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 4px;
  font-size: 14px;
}

.info-label {
  color: #606266;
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

/* 操作按钮 */
.node-actions {
  position: absolute;
  top: -8px;
  right: -8px;
  display: flex;
  gap: 4px;
  opacity: 0;
  transition: opacity 0.3s ease;
}

.tree-node:hover .node-actions,
.node-selected .node-actions {
  opacity: 1;
}

/* 子节点区域 - 基础样式 */
.children-section {
  margin-top: 20px;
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

/* 节点包装器 - 垂直排列 */
.tree-node-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  position: relative;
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

/* 响应式设计 */
@media (max-width: 768px) {
  .children-container {
    flex-direction: row;
    gap: 15px;
  }

  .tree-node {
    min-width: 140px;
    flex: 0 0 auto;
  }
}
</style>
