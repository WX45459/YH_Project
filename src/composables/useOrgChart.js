import { ref, reactive } from 'vue'
import { ElMessage } from 'element-plus'

export function useOrgChart() {
  // 树形数据
  const treeData = ref({})
  
  // 默认属性配置
  const defaultProps = {
    id: 'id',
    pid: 'pid',
    label: 'label',
    children: 'children'
  }
  
  // 自定义右键菜单
  const customMenus = [
    { name: '编辑节点', command: 'edit' },
    { name: '添加子节点', command: 'add' },
    { name: '删除节点', command: 'delete' }
  ]
  
  // 生成唯一ID
  const generateId = () => {
    return Date.now() + Math.random().toString(36).substr(2, 9)
  }
  
  // 查找节点
  const findNode = (data, id) => {
    if (data.id === id) {
      return data
    }
    
    if (data.children && data.children.length > 0) {
      for (let child of data.children) {
        const found = findNode(child, id)
        if (found) return found
      }
    }
    
    return null
  }
  
  // 查找父节点
  const findParentNode = (data, childId) => {
    if (data.children && data.children.length > 0) {
      for (let child of data.children) {
        if (child.id === childId) {
          return data
        }
        const found = findParentNode(child, childId)
        if (found) return found
      }
    }
    return null
  }
  
  // 添加节点
  const addNode = (nodeData) => {
    try {
      if (!nodeData.parentId) {
        // 添加根节点
        if (!treeData.value.id) {
          treeData.value = {
            id: nodeData.id || generateId(),
            label: nodeData.label,
            position: nodeData.position,
            department: nodeData.department,
            description: nodeData.description,
            color: nodeData.color,
            children: []
          }
        } else {
          // 如果已有根节点，创建新的根节点作为兄弟节点
          const newRoot = {
            id: nodeData.id || generateId(),
            label: nodeData.label,
            position: nodeData.position,
            department: nodeData.department,
            description: nodeData.description,
            color: nodeData.color,
            children: []
          }
          
          // 创建新的根节点容器
          const newTreeData = {
            id: generateId(),
            label: '组织架构',
            children: [treeData.value, newRoot]
          }
          treeData.value = newTreeData
        }
      } else {
        // 添加子节点
        const parentNode = findNode(treeData.value, nodeData.parentId)
        if (parentNode) {
          if (!parentNode.children) {
            parentNode.children = []
          }
          
          const newNode = {
            id: nodeData.id || generateId(),
            label: nodeData.label,
            position: nodeData.position,
            department: nodeData.department,
            description: nodeData.description,
            color: nodeData.color,
            children: []
          }
          
          parentNode.children.push(newNode)
        } else {
          throw new Error('未找到父节点')
        }
      }
      
      saveToLocalStorage()
      return true
    } catch (error) {
      console.error('添加节点失败:', error)
      ElMessage.error('添加节点失败')
      return false
    }
  }
  
  // 更新节点
  const updateNode = (nodeData) => {
    try {
      const node = findNode(treeData.value, nodeData.id)
      if (node) {
        Object.assign(node, {
          label: nodeData.label,
          position: nodeData.position,
          department: nodeData.department,
          description: nodeData.description,
          color: nodeData.color
        })
        
        saveToLocalStorage()
        return true
      } else {
        throw new Error('未找到要更新的节点')
      }
    } catch (error) {
      console.error('更新节点失败:', error)
      ElMessage.error('更新节点失败')
      return false
    }
  }
  
  // 删除节点
  const deleteNode = (nodeId) => {
    try {
      if (treeData.value.id === nodeId) {
        // 删除根节点
        treeData.value = {}
      } else {
        const parentNode = findParentNode(treeData.value, nodeId)
        if (parentNode && parentNode.children) {
          const index = parentNode.children.findIndex(child => child.id === nodeId)
          if (index > -1) {
            parentNode.children.splice(index, 1)
          }
        }
      }
      
      saveToLocalStorage()
      return true
    } catch (error) {
      console.error('删除节点失败:', error)
      ElMessage.error('删除节点失败')
      return false
    }
  }
  
  // 保存到本地存储
  const saveToLocalStorage = () => {
    try {
      localStorage.setItem('org-chart-data', JSON.stringify(treeData.value))
    } catch (error) {
      console.error('保存到本地存储失败:', error)
    }
  }
  
  // 从本地存储加载
  const loadFromLocalStorage = () => {
    try {
      const saved = localStorage.getItem('org-chart-data')
      if (saved) {
        treeData.value = JSON.parse(saved)
        return true
      }
    } catch (error) {
      console.error('从本地存储加载失败:', error)
    }
    return false
  }
  
  // 加载示例数据
  const loadSampleData = () => {
    treeData.value = {
      id: 1,
      label: '公司总部',
      position: 'CEO',
      department: '管理层',
      color: '#409eff',
      children: [
        {
          id: 2,
          label: '技术部',
          position: '技术总监',
          department: '技术部',
          color: '#67c23a',
          children: [
            {
              id: 3,
              label: '前端组',
              position: '前端负责人',
              department: '技术部',
              color: '#e6a23c'
            },
            {
              id: 4,
              label: '后端组',
              position: '后端负责人',
              department: '技术部',
              color: '#e6a23c'
            }
          ]
        },
        {
          id: 5,
          label: '市场部',
          position: '市场总监',
          department: '市场部',
          color: '#f56c6c',
          children: [
            {
              id: 6,
              label: '销售组',
              position: '销售经理',
              department: '市场部',
              color: '#909399'
            }
          ]
        },
        {
          id: 7,
          label: '人事部',
          position: '人事总监',
          department: '人事部',
          color: '#c71585'
        }
      ]
    }
    saveToLocalStorage()
  }
  
  // 加载数据
  const loadData = () => {
    if (!loadFromLocalStorage()) {
      loadSampleData()
    }
  }
  
  // 重置数据
  const resetData = () => {
    treeData.value = {}
    localStorage.removeItem('org-chart-data')
  }
  
  // 导出数据
  const exportData = () => {
    try {
      const dataStr = JSON.stringify(treeData.value, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = 'org-chart-data.json'
      link.click()
      URL.revokeObjectURL(url)
      ElMessage.success('导出成功')
    } catch (error) {
      console.error('导出失败:', error)
      ElMessage.error('导出失败')
    }
  }
  
  // 导入数据
  const importData = (file) => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader()
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target.result)
          treeData.value = data
          saveToLocalStorage()
          ElMessage.success('导入成功')
          resolve(true)
        } catch (error) {
          console.error('导入失败:', error)
          ElMessage.error('导入失败，请检查文件格式')
          reject(error)
        }
      }
      reader.onerror = () => {
        ElMessage.error('文件读取失败')
        reject(new Error('文件读取失败'))
      }
      reader.readAsText(file)
    })
  }
  
  return {
    treeData,
    defaultProps,
    customMenus,
    addNode,
    updateNode,
    deleteNode,
    loadData,
    resetData,
    exportData,
    importData,
    findNode,
    findParentNode
  }
}
