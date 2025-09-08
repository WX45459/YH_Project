// 示例组织架构数据
export const sampleOrgData = {
  id: 1,
  label: '公司总部',
  position: 'CEO',
  department: '管理层',
  description: '公司最高管理层',
  color: '#409eff',
  children: [
    {
      id: 2,
      label: '技术部',
      position: '技术总监',
      department: '技术部',
      description: '负责公司技术研发和产品开发',
      color: '#67c23a',
      children: [
        {
          id: 3,
          label: '前端组',
          position: '前端负责人',
          department: '技术部',
          description: '负责前端界面开发和用户体验',
          color: '#e6a23c',
          children: [
            {
              id: 8,
              label: 'Vue开发组',
              position: '高级前端工程师',
              department: '技术部',
              description: '专注于Vue.js技术栈开发',
              color: '#ffd700'
            },
            {
              id: 9,
              label: 'React开发组',
              position: '高级前端工程师',
              department: '技术部',
              description: '专注于React技术栈开发',
              color: '#ffd700'
            }
          ]
        },
        {
          id: 4,
          label: '后端组',
          position: '后端负责人',
          department: '技术部',
          description: '负责后端服务开发和数据库设计',
          color: '#e6a23c',
          children: [
            {
              id: 10,
              label: 'Java开发组',
              position: '高级后端工程师',
              department: '技术部',
              description: '使用Java技术栈开发后端服务',
              color: '#00ced1'
            },
            {
              id: 11,
              label: 'Python开发组',
              position: '高级后端工程师',
              department: '技术部',
              description: '使用Python技术栈开发后端服务',
              color: '#00ced1'
            }
          ]
        },
        {
          id: 5,
          label: '测试组',
          position: '测试负责人',
          department: '技术部',
          description: '负责产品质量保证和测试',
          color: '#e6a23c'
        }
      ]
    },
    {
      id: 6,
      label: '市场部',
      position: '市场总监',
      department: '市场部',
      description: '负责市场推广和品牌建设',
      color: '#f56c6c',
      children: [
        {
          id: 12,
          label: '销售组',
          position: '销售经理',
          department: '市场部',
          description: '负责产品销售和客户关系维护',
          color: '#909399',
          children: [
            {
              id: 15,
              label: '国内销售',
              position: '销售专员',
              department: '市场部',
              description: '负责国内市场销售',
              color: '#ff69b4'
            },
            {
              id: 16,
              label: '海外销售',
              position: '销售专员',
              department: '市场部',
              description: '负责海外市场销售',
              color: '#ff69b4'
            }
          ]
        },
        {
          id: 13,
          label: '推广组',
          position: '推广经理',
          department: '市场部',
          description: '负责品牌推广和营销活动',
          color: '#909399'
        }
      ]
    },
    {
      id: 7,
      label: '人事部',
      position: '人事总监',
      department: '人事部',
      description: '负责人力资源管理和员工发展',
      color: '#c71585',
      children: [
        {
          id: 14,
          label: '招聘组',
          position: '招聘经理',
          department: '人事部',
          description: '负责人才招聘和面试',
          color: '#ff4500'
        }
      ]
    }
  ]
}

// 节点类型配置
export const nodeTypes = {
  CEO: {
    color: '#409eff',
    icon: '👑',
    description: '首席执行官'
  },
  DIRECTOR: {
    color: '#67c23a',
    icon: '👔',
    description: '部门总监'
  },
  MANAGER: {
    color: '#e6a23c',
    icon: '👨‍💼',
    description: '部门经理'
  },
  LEADER: {
    color: '#f56c6c',
    icon: '👩‍💼',
    description: '团队负责人'
  },
  EMPLOYEE: {
    color: '#909399',
    icon: '👤',
    description: '普通员工'
  }
}

// 部门配置
export const departments = [
  { value: '管理层', label: '管理层', color: '#409eff' },
  { value: '技术部', label: '技术部', color: '#67c23a' },
  { value: '市场部', label: '市场部', color: '#f56c6c' },
  { value: '人事部', label: '人事部', color: '#c71585' },
  { value: '财务部', label: '财务部', color: '#e6a23c' },
  { value: '运营部', label: '运营部', color: '#909399' }
]

// 职位配置
export const positions = [
  { value: 'CEO', label: '首席执行官' },
  { value: 'CTO', label: '首席技术官' },
  { value: 'CMO', label: '首席营销官' },
  { value: '总监', label: '部门总监' },
  { value: '经理', label: '部门经理' },
  { value: '主管', label: '团队主管' },
  { value: '负责人', label: '项目负责人' },
  { value: '专员', label: '专员' },
  { value: '工程师', label: '工程师' },
  { value: '助理', label: '助理' }
]
