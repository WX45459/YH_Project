<template>
  <div class="project-overview">
    <div class="project-list">
      <div class="list-header">
        <h2>项目总览</h2>
        <el-button type="primary" @click="createNewProject">
          <el-icon><Plus /></el-icon>
          新建项目
        </el-button>
      </div>
      
      <div class="project-table">
        <div class="table-header">
          <div class="col-index">序号</div>
          <div class="col-name">项目名称</div>
          <div class="col-amount">金额</div>
          <div class="col-time">创建时间</div>
          <div class="col-actions">操作</div>
        </div>
        
        <div class="table-body">
          <div 
            v-for="(project, index) in projects" 
            :key="project.id" 
            class="table-row"
          >
            <div class="col-index">{{ index + 1 }}</div>
            <div class="col-name">{{ project.name }}</div>
            <div class="col-amount">¥{{ formatAmount(project.amount) }}</div>
            <div class="col-time">{{ formatDate(project.createTime) }}</div>
            <div class="col-actions">
              <el-button size="small" type="primary" @click="editProject(project)">
                编辑
              </el-button>
              <el-button size="small" type="success" @click="designProject(project)">
                设计
              </el-button>
              <el-button size="small" type="danger" @click="deleteProject(project)">
                删除
              </el-button>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 新建/编辑项目弹窗 -->
    <el-dialog
      v-model="projectModalVisible"
      :title="isEditMode ? '编辑项目' : '新建项目'"
      width="500px"
    >
      <el-form
        ref="formRef"
        :model="projectForm"
        :rules="formRules"
        label-width="80px"
      >
        <el-form-item label="项目名称" prop="name">
          <el-input
            v-model="projectForm.name"
            placeholder="请输入项目名称"
            clearable
          />
        </el-form-item>
        
        <el-form-item label="项目金额" prop="amount">
          <el-input-number
            v-model="projectForm.amount"
            :min="0"
            :precision="2"
            placeholder="请输入项目金额"
            style="width: 100%"
          />
        </el-form-item>
      </el-form>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="projectModalVisible = false">取消</el-button>
          <el-button type="primary" @click="saveProject" :loading="saving">
            {{ isEditMode ? '更新' : '创建' }}
          </el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'

const router = useRouter()

// 项目列表数据
const projects = ref([])

// 弹窗控制
const projectModalVisible = ref(false)
const isEditMode = ref(false)
const saving = ref(false)
const formRef = ref()

// 表单数据
const projectForm = reactive({
  id: null,
  name: '',
  amount: null
})

// 表单验证规则
const formRules = {
  name: [
    { required: true, message: '请输入项目名称', trigger: 'blur' },
    { min: 1, max: 50, message: '项目名称长度在 1 到 50 个字符', trigger: 'blur' }
  ],
  amount: [
    { required: true, message: '请输入项目金额', trigger: 'blur' },
    { type: 'number', min: 0, message: '金额必须大于等于 0', trigger: 'blur' }
  ]
}

// 加载项目列表
const loadProjects = () => {
  const saved = localStorage.getItem('performance-projects')
  if (saved) {
    projects.value = JSON.parse(saved)
  } else {
    // 示例数据
    projects.value = [
      {
        id: 1,
        name: '项目A',
        amount: 1000000,
        createTime: new Date('2024-01-15').getTime()
      },
      {
        id: 2,
        name: '项目B',
        amount: 800000,
        createTime: new Date('2024-02-20').getTime()
      },
      {
        id: 3,
        name: '项目C',
        amount: 600000,
        createTime: new Date('2024-03-10').getTime()
      }
    ]
    saveProjects()
  }
}

// 保存项目列表
const saveProjects = () => {
  localStorage.setItem('performance-projects', JSON.stringify(projects.value))
}

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 格式化日期
const formatDate = (timestamp) => {
  return new Date(timestamp).toLocaleDateString('zh-CN')
}

// 新建项目
const createNewProject = () => {
  isEditMode.value = false
  projectForm.id = null
  projectForm.name = ''
  projectForm.amount = null
  projectModalVisible.value = true
}

// 编辑项目
const editProject = (project) => {
  isEditMode.value = true
  projectForm.id = project.id
  projectForm.name = project.name
  projectForm.amount = project.amount
  projectModalVisible.value = true
}

// 保存项目
const saveProject = async () => {
  if (!formRef.value) return
  
  try {
    await formRef.value.validate()
    saving.value = true
    
    if (isEditMode.value) {
      // 更新项目
      const index = projects.value.findIndex(p => p.id === projectForm.id)
      if (index > -1) {
        projects.value[index] = {
          ...projects.value[index],
          name: projectForm.name,
          amount: projectForm.amount
        }
      }
      ElMessage.success('项目更新成功')
    } else {
      // 新建项目
      const newProject = {
        id: Date.now(),
        name: projectForm.name,
        amount: projectForm.amount,
        createTime: Date.now()
      }
      projects.value.unshift(newProject)
      ElMessage.success('项目创建成功')
    }
    
    saveProjects()
    projectModalVisible.value = false
  } catch (error) {
    console.error('表单验证失败:', error)
  } finally {
    saving.value = false
  }
}

// 设计项目
const designProject = (project) => {
  // 将项目数据存储到设计页面
  localStorage.setItem('current-project', JSON.stringify(project))
  router.push('/design')
}

// 删除项目
const deleteProject = async (project) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除项目 "${project.name}" 吗？`,
      '确认删除',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    )
    
    const index = projects.value.findIndex(p => p.id === project.id)
    if (index > -1) {
      projects.value.splice(index, 1)
      saveProjects()
      ElMessage.success('删除成功')
    }
  } catch {
    ElMessage.info('已取消删除')
  }
}

onMounted(() => {
  loadProjects()
})
</script>

<style scoped>
.project-overview {
  height: 100vh;
  padding: 20px;
  background: #f5f7fa;
}

.project-list {
  max-width: 1200px;
  margin: 0 auto;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e4e7ed;
}

.list-header h2 {
  margin: 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.project-table {
  padding: 0;
}

.table-header {
  display: grid;
  grid-template-columns: 80px 1fr 150px 150px 200px;
  gap: 20px;
  padding: 15px 20px;
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  color: #606266;
}

.table-body {
  max-height: 60vh;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 80px 1fr 150px 150px 200px;
  gap: 20px;
  padding: 15px 20px;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  transition: background-color 0.3s;
}

.table-row:hover {
  background: #f8f9fa;
}

.col-index {
  text-align: center;
  color: #909399;
}

.col-name {
  font-weight: 500;
  color: #303133;
}

.col-amount {
  font-weight: 600;
  color: #67c23a;
  text-align: right;
}

.col-time {
  color: #606266;
  text-align: center;
}

.col-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

.dialog-footer {
  text-align: right;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input__inner) {
  border-radius: 6px;
}
</style>
