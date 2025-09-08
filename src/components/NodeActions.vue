<template>
  <div class="node-actions">
    <el-tooltip content="编辑节点" placement="top">
      <el-button
        size="small"
        type="primary"
        :icon="Edit"
        circle
        @click="handleEdit"
      />
    </el-tooltip>
    
    <el-tooltip content="添加子节点" placement="top">
      <el-button
        size="small"
        type="success"
        :icon="Plus"
        circle
        @click="handleAddChild"
      />
    </el-tooltip>
    
    <el-tooltip content="删除节点" placement="top">
      <el-button
        size="small"
        type="danger"
        :icon="Delete"
        circle
        @click="handleDelete"
      />
    </el-tooltip>
  </div>
</template>

<script setup>
import { Edit, Plus, Delete } from '@element-plus/icons-vue'

const props = defineProps({
  node: {
    type: Object,
    required: true
  }
})

const emit = defineEmits(['edit', 'add-child', 'delete'])

const handleEdit = () => {
  emit('edit', props.node)
}

const handleAddChild = () => {
  emit('add-child', props.node)
}

const handleDelete = () => {
  emit('delete', props.node)
}
</script>

<style scoped>
.node-actions {
  display: flex;
  gap: 4px;
  justify-content: center;
  margin-top: 8px;
}

.node-actions .el-button {
  width: 24px;
  height: 24px;
  padding: 0;
}

:deep(.el-button .el-icon) {
  font-size: 12px;
}
</style>
