<template>
  <el-dialog
    v-model="dialogVisible"
    :title="isEdit ? '编辑节点' : '添加节点'"
    width="500px"
    :before-close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="80px"
      label-position="left"
    >
      <el-form-item label="节点名称" prop="label">
        <el-input
          v-model="formData.label"
          :placeholder="isRootNode ? '请输入项目名称' : '请输入人员名字'"
          clearable
        />
      </el-form-item>
      
      <el-form-item v-if="!isRootNode" label="百分比" prop="percentage">
        <el-input-number
          v-model="formData.percentage"
          :min="0"
          :max="100"
          :precision="2"
          placeholder="请输入百分比"
          style="width: 100%"
        />
      </el-form-item>
      
      <el-form-item v-if="isRootNode" label="金额" prop="amount">
        <el-input-number
          v-model="formData.amount"
          :min="0"
          :precision="2"
          placeholder="请输入金额"
          style="width: 100%"
        />
      </el-form-item>
      
      <el-form-item label="节点颜色" prop="color">
        <el-color-picker
          v-model="formData.color"
          show-alpha
          :predefine="predefineColors"
        />
      </el-form-item>
    </el-form>
    
    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSave" :loading="saving">
          {{ isEdit ? '更新' : '添加' }}
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, nextTick } from 'vue'
import { ElMessage } from 'element-plus'

const props = defineProps({
  visible: {
    type: Boolean,
    default: false
  },
  nodeData: {
    type: Object,
    default: () => ({})
  },
  isEdit: {
    type: Boolean,
    default: false
  },
  isRootNode: {
    type: Boolean,
    default: false
  }
})

const emit = defineEmits(['update:visible', 'save', 'cancel'])

const formRef = ref()
const saving = ref(false)

const dialogVisible = ref(false)

const formData = reactive({
  id: null,
  label: '',
  percentage: null,
  amount: null,
  description: '',
  color: '#409eff',
  parentId: null
})

const rules = {
  label: [
    { required: true, message: '请输入节点名称', trigger: 'blur' },
    { min: 1, max: 50, message: '节点名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  percentage: [
    { required: true, message: '请输入百分比', trigger: 'blur' },
    { type: 'number', min: 0, max: 100, message: '百分比必须在 0-100 之间', trigger: 'blur' }
  ],
  amount: [
    { required: true, message: '请输入金额', trigger: 'blur' },
    { type: 'number', min: 0, message: '金额必须大于等于 0', trigger: 'blur' }
  ]
}

const predefineColors = [
  '#409eff',
  '#67c23a',
  '#e6a23c',
  '#f56c6c',
  '#909399',
  '#c71585',
  '#ff4500',
  '#ffd700',
  '#00ced1',
  '#ff69b4'
]

// 监听visible变化
watch(() => props.visible, (newVal) => {
  dialogVisible.value = newVal
  if (newVal) {
    initFormData()
    nextTick(() => {
      formRef.value?.clearValidate()
    })
  }
})

// 监听dialogVisible变化
watch(dialogVisible, (newVal) => {
  emit('update:visible', newVal)
})

// 初始化表单数据
const initFormData = () => {
  if (props.isEdit && props.nodeData) {
    Object.assign(formData, {
      id: props.nodeData.id,
      label: props.nodeData.label || '',
      percentage: props.nodeData.percentage || null,
      amount: props.nodeData.amount || null,
      description: props.nodeData.description || '',
      color: props.nodeData.color || '#409eff',
      parentId: props.nodeData.parentId || null
    })
  } else {
    Object.assign(formData, {
      id: props.nodeData?.id || Date.now(),
      label: '',
      percentage: null,
      amount: null,
      description: '',
      color: '#409eff',
      parentId: props.nodeData?.parentId || null
    })
  }
}

// 保存
const handleSave = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    // 模拟异步操作
    await new Promise(resolve => setTimeout(resolve, 500))
    
    const nodeData = { ...formData }
    emit('save', nodeData)
    
    ElMessage.success(props.isEdit ? '更新成功' : '添加成功')
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    saving.value = false
  }
}

// 关闭弹窗
const handleClose = () => {
  dialogVisible.value = false
  emit('cancel')
}
</script>

<style scoped>
.dialog-footer {
  text-align: right;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input__inner) {
  border-radius: 6px;
}

:deep(.el-textarea__inner) {
  border-radius: 6px;
}
</style>
