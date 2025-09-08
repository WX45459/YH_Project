<template>
  <div class="query-page">
    <div class="query-header">
      <h2>人员查询</h2>
      <p>查询人员在所有项目中的收入情况</p>
    </div>
    
    <div class="query-content">
      <div class="query-filters">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>查询条件</span>
            </div>
          </template>
          
          <el-form :model="queryForm" label-width="100px">
            <el-row :gutter="20">
              <el-col :span="8">
                <el-form-item label="姓名">
                  <el-input
                    v-model="queryForm.name"
                    placeholder="请输入姓名"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item label="工号">
                  <el-input
                    v-model="queryForm.employeeId"
                    placeholder="请输入工号"
                    clearable
                  />
                </el-form-item>
              </el-col>
              <el-col :span="8">
                <el-form-item>
                  <el-button type="primary" @click="handleQuery">
                    <el-icon><Search /></el-icon>
                    查询
                  </el-button>
                  <el-button @click="resetQuery">
                    <el-icon><Refresh /></el-icon>
                    重置
                  </el-button>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </el-card>
      </div>
      
      <div class="query-results" v-if="queryResult">
        <el-card>
          <template #header>
            <div class="card-header">
              <span>查询结果</span>
            </div>
          </template>
          
          <div class="person-info">
            <div class="person-details">
              <h3>{{ queryResult.name }}</h3>
              <p>工号: {{ queryResult.employeeId }}</p>
            </div>
            
            <div class="total-amount">
              <div class="amount-label">总收入</div>
              <div class="amount-value">¥{{ formatAmount(queryResult.totalAmount) }}</div>
            </div>
          </div>
          
          <div class="project-details">
            <h4>项目明细</h4>
            <div class="project-table">
              <div class="table-header">
                <div class="col-project">项目名称</div>
                <div class="col-role">角色</div>
                <div class="col-percentage">占比</div>
                <div class="col-amount">金额</div>
              </div>
              
              <div class="table-body">
                <div 
                  v-for="(item, index) in queryResult.projects" 
                  :key="index" 
                  class="table-row"
                >
                  <div class="col-project">{{ item.projectName }}</div>
                  <div class="col-role">{{ item.role }}</div>
                  <div class="col-percentage">{{ item.percentage }}%</div>
                  <div class="col-amount">¥{{ formatAmount(item.amount) }}</div>
                </div>
              </div>
            </div>
          </div>
        </el-card>
      </div>
      
      <div class="no-result" v-else-if="hasSearched">
        <el-empty description="未找到相关人员信息" />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'

// 查询表单
const queryForm = reactive({
  name: '',
  employeeId: ''
})

// 查询结果
const queryResult = ref(null)
const hasSearched = ref(false)

// 人员数据（模拟数据）
const employeeData = ref([
  {
    name: '张三',
    employeeId: 'E001',
    projects: [
      {
        projectName: '项目A',
        role: '经理',
        percentage: 5,
        amount: 5000
      },
      {
        projectName: '项目B',
        role: '工艺',
        percentage: 10,
        amount: 8000
      }
    ]
  },
  {
    name: '李四',
    employeeId: 'E002',
    projects: [
      {
        projectName: '项目A',
        role: '设备',
        percentage: 10,
        amount: 10000
      },
      {
        projectName: '项目C',
        role: '结构',
        percentage: 10,
        amount: 6000
      }
    ]
  },
  {
    name: '王五',
    employeeId: 'E003',
    projects: [
      {
        projectName: '项目A',
        role: '仪表',
        percentage: 10,
        amount: 10000
      },
      {
        projectName: '项目B',
        role: '建筑',
        percentage: 10,
        amount: 12000
      }
    ]
  },
  {
    name: '赵六',
    employeeId: 'E004',
    projects: [
      {
        projectName: '项目A',
        role: '电气',
        percentage: 10,
        amount: 10000
      },
      {
        projectName: '项目C',
        role: '经理',
        percentage: 5,
        amount: 3000
      }
    ]
  }
])

// 格式化金额
const formatAmount = (amount) => {
  if (!amount) return '0.00'
  return Number(amount).toLocaleString('zh-CN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  })
}

// 执行查询
const handleQuery = () => {
  if (!queryForm.name && !queryForm.employeeId) {
    ElMessage.warning('请输入姓名或工号')
    return
  }
  
  hasSearched.value = true
  
  // 查找匹配的人员
  const foundEmployee = employeeData.value.find(emp => {
    const nameMatch = queryForm.name ? emp.name.includes(queryForm.name) : true
    const idMatch = queryForm.employeeId ? emp.employeeId.includes(queryForm.employeeId) : true
    return nameMatch && idMatch
  })
  
  if (foundEmployee) {
    // 计算总收入
    const totalAmount = foundEmployee.projects.reduce((sum, project) => sum + project.amount, 0)
    
    queryResult.value = {
      ...foundEmployee,
      totalAmount
    }
    
    ElMessage.success('查询成功')
  } else {
    queryResult.value = null
    ElMessage.warning('未找到匹配的人员')
  }
}

// 重置查询
const resetQuery = () => {
  queryForm.name = ''
  queryForm.employeeId = ''
  queryResult.value = null
  hasSearched.value = false
  ElMessage.info('查询条件已重置')
}
</script>

<style scoped>
.query-page {
  height: 100vh;
  padding: 20px;
  background: #f5f7fa;
  overflow-y: auto;
}

.query-header {
  margin-bottom: 20px;
}

.query-header h2 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 24px;
  font-weight: 600;
}

.query-header p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.query-content {
  max-width: 1200px;
  margin: 0 auto;
}

.query-filters {
  margin-bottom: 20px;
}

.query-results {
  margin-bottom: 20px;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-weight: 600;
  color: #303133;
}

.person-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  background: #f8f9fa;
  border-radius: 8px;
  margin-bottom: 20px;
}

.person-details h3 {
  margin: 0 0 8px 0;
  color: #303133;
  font-size: 20px;
  font-weight: 600;
}

.person-details p {
  margin: 0;
  color: #606266;
  font-size: 14px;
}

.total-amount {
  text-align: center;
}

.amount-label {
  font-size: 14px;
  color: #909399;
  margin-bottom: 8px;
}

.amount-value {
  font-size: 28px;
  font-weight: 600;
  color: #67c23a;
}

.project-details h4 {
  margin: 0 0 16px 0;
  color: #303133;
  font-size: 16px;
  font-weight: 600;
}

.project-table {
  padding: 0;
}

.table-header {
  display: grid;
  grid-template-columns: 1fr 120px 80px 120px;
  gap: 20px;
  padding: 15px 0;
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
  font-weight: 600;
  color: #606266;
}

.table-body {
  max-height: 400px;
  overflow-y: auto;
}

.table-row {
  display: grid;
  grid-template-columns: 1fr 120px 80px 120px;
  gap: 20px;
  padding: 15px 0;
  border-bottom: 1px solid #f0f0f0;
  align-items: center;
  transition: background-color 0.3s;
}

.table-row:hover {
  background: #f8f9fa;
}

.col-project {
  font-weight: 500;
  color: #303133;
}

.col-role {
  color: #606266;
  text-align: center;
}

.col-percentage {
  color: #409eff;
  font-weight: 600;
  text-align: center;
}

.col-amount {
  font-weight: 600;
  color: #67c23a;
  text-align: right;
}

.no-result {
  display: flex;
  justify-content: center;
  align-items: center;
  min-height: 200px;
}

:deep(.el-form-item__label) {
  font-weight: 500;
}

:deep(.el-input__inner) {
  border-radius: 6px;
}

:deep(.el-card__header) {
  background: #f8f9fa;
  border-bottom: 1px solid #e4e7ed;
}
</style>
