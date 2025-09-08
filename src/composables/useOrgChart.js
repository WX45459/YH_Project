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
  
  // 计算子节点金额
  const calculateChildAmount = (parentAmount, percentage) => {
    if (!parentAmount || !percentage) return 0
    return (parentAmount * percentage) / 100
  }

  // 添加节点
  const addNode = (nodeData) => {
    try {
      if (!nodeData.parentId) {
        // 添加根节点 - 允许多个根节点
        if (!treeData.value.id) {
          // 如果还没有根节点，创建虚拟根节点和第一个实际根节点
          treeData.value = {
            id: 'virtual-root',
            label: '项目根节点',
            children: [{
              id: nodeData.id || generateId(),
              label: nodeData.label,
              amount: nodeData.amount,
              color: nodeData.color,
              children: []
            }]
          }
        } else {
          // 如果已有根节点，将新根节点添加到虚拟根节点的子节点中
          if (!treeData.value.children) {
            treeData.value.children = []
          }
          
          const newRootNode = {
            id: nodeData.id || generateId(),
            label: nodeData.label,
            amount: nodeData.amount,
            color: nodeData.color,
            children: []
          }
          
          treeData.value.children.push(newRootNode)
        }
      } else {
        // 添加子节点（普通节点）
        const parentNode = findNode(treeData.value, nodeData.parentId)
        if (parentNode) {
          if (!parentNode.children) {
            parentNode.children = []
          }
          
          // 计算子节点金额：百分比 × 父节点金额
          const calculatedAmount = calculateChildAmount(parentNode.amount, nodeData.percentage)
          
          const newNode = {
            id: nodeData.id || generateId(),
            label: nodeData.label,
            percentage: nodeData.percentage,
            amount: calculatedAmount,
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
        // 如果是普通节点且更新了百分比，重新计算金额
        let finalAmount = nodeData.amount
        if (nodeData.parentId && nodeData.percentage) {
          const parentNode = findNode(treeData.value, nodeData.parentId)
          if (parentNode && parentNode.amount) {
            finalAmount = calculateChildAmount(parentNode.amount, nodeData.percentage)
          }
        }
        
        Object.assign(node, {
          label: nodeData.label,
          percentage: nodeData.percentage,
          amount: finalAmount,
          color: nodeData.color
        })
        
        // 如果更新了节点的百分比，需要重新计算所有子节点的金额
        if (node.children && node.children.length > 0) {
          node.children.forEach(child => {
            if (child.percentage) {
              child.amount = calculateChildAmount(node.amount, child.percentage)
            }
          })
        }
        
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
        // 删除虚拟根节点
        treeData.value = {}
      } else {
        const parentNode = findParentNode(treeData.value, nodeId)
        if (parentNode && parentNode.children) {
          const index = parentNode.children.findIndex(child => child.id === nodeId)
          if (index > -1) {
            parentNode.children.splice(index, 1)
          }
        }
        
        // 如果删除后虚拟根节点没有子节点了，清空整个树
        if (treeData.value.id === 'virtual-root' && (!treeData.value.children || treeData.value.children.length === 0)) {
          treeData.value = {}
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
      label: '项目A',
      amount: 1000000,
      color: '#409eff',
      children: [
        {
          id: 2,
          label: '公司',
          percentage: 70,
          amount: 700000,
          description: '公司部分',
          color: '#67c23a',
          children: []
        },
        {
          id: 3,
          label: '设计部',
          percentage: 30,
          amount: 300000,
          description: '设计部门',
          color: '#e6a23c',
          children: [
            {
              id: 4,
              label: '奖金池',
              percentage: 20,
              amount: 60000,
              description: '奖金池',
              color: '#f56c6c',
              children: []
            },
            {
              id: 5,
              label: '可分配',
              percentage: 80,
              amount: 240000,
              description: '可分配部分',
              color: '#909399',
              children: [
                {
                  id: 6,
                  label: '方案',
                  percentage: 20,
                  amount: 48000,
                  description: '方案设计',
                  color: '#c71585',
                  children: [
                    {
                      id: 7,
                      label: '经理',
                      percentage: 5,
                      amount: 2400,
                      description: '项目经理',
                      color: '#ff4500'
                    },
                    {
                      id: 8,
                      label: '工艺',
                      percentage: 10,
                      amount: 4800,
                      description: '工艺设计',
                      color: '#ffd700'
                    },
                    {
                      id: 9,
                      label: '设备',
                      percentage: 10,
                      amount: 4800,
                      description: '设备设计',
                      color: '#00ced1'
                    },
                    {
                      id: 10,
                      label: '仪表',
                      percentage: 10,
                      amount: 4800,
                      description: '仪表设计',
                      color: '#ff69b4'
                    },
                    {
                      id: 11,
                      label: '结构',
                      percentage: 10,
                      amount: 4800,
                      description: '结构设计',
                      color: '#32cd32'
                    },
                    {
                      id: 12,
                      label: '建筑',
                      percentage: 10,
                      amount: 4800,
                      description: '建筑设计',
                      color: '#ff6347'
                    },
                    {
                      id: 13,
                      label: '电气',
                      percentage: 10,
                      amount: 4800,
                      description: '电气设计',
                      color: '#9370db'
                    }
                  ]
                },
                {
                  id: 14,
                  label: '规划',
                  percentage: 20,
                  amount: 48000,
                  description: '规划设计',
                  color: '#c71585',
                  children: [
                    {
                      id: 15,
                      label: '经理',
                      percentage: 5,
                      amount: 2400,
                      description: '项目经理',
                      color: '#ff4500'
                    },
                    {
                      id: 16,
                      label: '工艺',
                      percentage: 10,
                      amount: 4800,
                      description: '工艺设计',
                      color: '#ffd700'
                    },
                    {
                      id: 17,
                      label: '设备',
                      percentage: 10,
                      amount: 4800,
                      description: '设备设计',
                      color: '#00ced1'
                    },
                    {
                      id: 18,
                      label: '仪表',
                      percentage: 10,
                      amount: 4800,
                      description: '仪表设计',
                      color: '#ff69b4'
                    },
                    {
                      id: 19,
                      label: '结构',
                      percentage: 10,
                      amount: 4800,
                      description: '结构设计',
                      color: '#32cd32'
                    },
                    {
                      id: 20,
                      label: '建筑',
                      percentage: 10,
                      amount: 4800,
                      description: '建筑设计',
                      color: '#ff6347'
                    },
                    {
                      id: 21,
                      label: '电气',
                      percentage: 10,
                      amount: 4800,
                      description: '电气设计',
                      color: '#9370db'
                    }
                  ]
                },
                {
                  id: 22,
                  label: '初步设计',
                  percentage: 20,
                  amount: 48000,
                  description: '初步设计',
                  color: '#c71585',
                  children: [
                    {
                      id: 23,
                      label: '经理',
                      percentage: 5,
                      amount: 2400,
                      description: '项目经理',
                      color: '#ff4500'
                    },
                    {
                      id: 24,
                      label: '工艺',
                      percentage: 10,
                      amount: 4800,
                      description: '工艺设计',
                      color: '#ffd700'
                    },
                    {
                      id: 25,
                      label: '设备',
                      percentage: 10,
                      amount: 4800,
                      description: '设备设计',
                      color: '#00ced1'
                    },
                    {
                      id: 26,
                      label: '仪表',
                      percentage: 10,
                      amount: 4800,
                      description: '仪表设计',
                      color: '#ff69b4'
                    },
                    {
                      id: 27,
                      label: '结构',
                      percentage: 10,
                      amount: 4800,
                      description: '结构设计',
                      color: '#32cd32'
                    },
                    {
                      id: 28,
                      label: '建筑',
                      percentage: 10,
                      amount: 4800,
                      description: '建筑设计',
                      color: '#ff6347'
                    },
                    {
                      id: 29,
                      label: '电气',
                      percentage: 10,
                      amount: 4800,
                      description: '电气设计',
                      color: '#9370db'
                    }
                  ]
                },
                {
                  id: 30,
                  label: '施工',
                  percentage: 20,
                  amount: 48000,
                  description: '施工设计',
                  color: '#c71585',
                  children: [
                    {
                      id: 31,
                      label: '经理',
                      percentage: 5,
                      amount: 2400,
                      description: '项目经理',
                      color: '#ff4500'
                    },
                    {
                      id: 32,
                      label: '工艺',
                      percentage: 10,
                      amount: 4800,
                      description: '工艺设计',
                      color: '#ffd700'
                    },
                    {
                      id: 33,
                      label: '设备',
                      percentage: 10,
                      amount: 4800,
                      description: '设备设计',
                      color: '#00ced1'
                    },
                    {
                      id: 34,
                      label: '仪表',
                      percentage: 10,
                      amount: 4800,
                      description: '仪表设计',
                      color: '#ff69b4'
                    },
                    {
                      id: 35,
                      label: '结构',
                      percentage: 10,
                      amount: 4800,
                      description: '结构设计',
                      color: '#32cd32'
                    },
                    {
                      id: 36,
                      label: '建筑',
                      percentage: 10,
                      amount: 4800,
                      description: '建筑设计',
                      color: '#ff6347'
                    },
                    {
                      id: 37,
                      label: '电气',
                      percentage: 10,
                      amount: 4800,
                      description: '电气设计',
                      color: '#9370db'
                    }
                  ]
                },
                {
                  id: 38,
                  label: '专篇',
                  percentage: 20,
                  amount: 48000,
                  description: '专篇设计',
                  color: '#c71585',
                  children: [
                    {
                      id: 39,
                      label: '经理',
                      percentage: 5,
                      amount: 2400,
                      description: '项目经理',
                      color: '#ff4500'
                    },
                    {
                      id: 40,
                      label: '工艺',
                      percentage: 10,
                      amount: 4800,
                      description: '工艺设计',
                      color: '#ffd700'
                    },
                    {
                      id: 41,
                      label: '设备',
                      percentage: 10,
                      amount: 4800,
                      description: '设备设计',
                      color: '#00ced1'
                    },
                    {
                      id: 42,
                      label: '仪表',
                      percentage: 10,
                      amount: 4800,
                      description: '仪表设计',
                      color: '#ff69b4'
                    },
                    {
                      id: 43,
                      label: '结构',
                      percentage: 10,
                      amount: 4800,
                      description: '结构设计',
                      color: '#32cd32'
                    },
                    {
                      id: 44,
                      label: '建筑',
                      percentage: 10,
                      amount: 4800,
                      description: '建筑设计',
                      color: '#ff6347'
                    },
                    {
                      id: 45,
                      label: '电气',
                      percentage: 10,
                      amount: 4800,
                      description: '电气设计',
                      color: '#9370db'
                    }
                  ]
                }
              ]
            }
          ]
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
