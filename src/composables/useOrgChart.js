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

  // 节点类型枚举
  const NodeType = {
    ROOT: 'root',
    NORMAL: 'normal'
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

  // 创建节点数据
  const createNodeData = (nodeData, type) => {
    const baseNode = {
      id: nodeData.id || generateId(),
      label: nodeData.label,
      color: nodeData.color || '#409eff',
      children: [],
      metadata: {
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        version: 1
      }
    }

    if (type === NodeType.ROOT) {
      return {
        ...baseNode,
        type: NodeType.ROOT,
        amount: nodeData.amount
      }
    } else {
      return {
        ...baseNode,
        type: NodeType.NORMAL,
        percentage: nodeData.percentage,
        amount: nodeData.amount || 0,
        parentId: nodeData.parentId,
        pid: nodeData.pid || nodeData.parentId
      }
    }
  }

  // 添加节点
  const addNode = (nodeData) => {
    try {
      if (!nodeData.parentId) {
        // 添加根节点
        if (!treeData.value.id) {
          // 创建第一个根节点
          treeData.value = createNodeData(nodeData, NodeType.ROOT)
        } else {
          // 如果已有根节点，创建新的根节点作为兄弟节点
          const newRootNode = createNodeData(nodeData, NodeType.ROOT)

          // 创建虚拟根节点来包含多个根节点
          if (treeData.value.type !== 'virtual-root') {
            const currentRoot = { ...treeData.value }
            treeData.value = {
              id: 'virtual-root',
              label: '项目根节点',
              type: 'virtual-root',
              children: [currentRoot, newRootNode]
            }
          } else {
            treeData.value.children.push(newRootNode)
          }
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

          const newNode = createNodeData({
            ...nodeData,
            amount: calculatedAmount,
            pid: nodeData.parentId
          }, NodeType.NORMAL)

          parentNode.children.push(newNode)

          // 更新父节点的元数据
          if (!parentNode.metadata) {
            parentNode.metadata = {
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
              version: 1
            }
          } else {
            parentNode.metadata.updatedAt = new Date().toISOString()
            parentNode.metadata.version++
          }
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
        // 更新节点基本信息
        Object.assign(node, {
          label: nodeData.label,
          color: nodeData.color,
          metadata: {
            ...node.metadata,
            updatedAt: new Date().toISOString(),
            version: node.metadata.version + 1
          }
        })

        // 根据节点类型处理特殊字段
        if (node.type === NodeType.ROOT) {
          node.amount = nodeData.amount
        } else if (node.type === NodeType.NORMAL) {
          node.percentage = nodeData.percentage

          // 重新计算金额
          const parentNode = findNode(treeData.value, node.parentId)
          if (parentNode && parentNode.amount) {
            node.amount = calculateChildAmount(parentNode.amount, nodeData.percentage)
          }
        }

        // 如果更新了节点的金额或百分比，需要重新计算所有子节点的金额
        if (node.children && node.children.length > 0) {
          recalculateChildrenAmounts(node)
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

  // 递归重新计算子节点金额
  const recalculateChildrenAmounts = (parentNode) => {
    if (parentNode.children && parentNode.children.length > 0) {
      parentNode.children.forEach(child => {
        if (child.type === NodeType.NORMAL && child.percentage) {
          child.amount = calculateChildAmount(parentNode.amount, child.percentage)
          child.metadata.updatedAt = new Date().toISOString()
          child.metadata.version++

          // 递归处理子节点的子节点
          recalculateChildrenAmounts(child)
        }
      })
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
    const now = new Date().toISOString()
    treeData.value = {
      id: 1,
      label: '项目A',
      amount: 11111,
      color: '#409eff',
      type: NodeType.ROOT,
      metadata: {
        createdAt: now,
        updatedAt: now,
        version: 1
      },
      children: [
        {
          id: 2,
          pid: 1,
          label: '公司',
          percentage: 70,
          amount: 7777.7,
          description: '公司部分',
          color: '#67c23a',
          type: NodeType.NORMAL,
          metadata: {
            createdAt: now,
            updatedAt: now,
            version: 1
          },
          children: []
        },
        {
          id: 3,
          pid: 1,
          label: '设计部',
          percentage: 30,
          amount: 3333.3,
          description: '设计部门',
          color: '#e6a23c',
          type: NodeType.NORMAL,
          metadata: {
            createdAt: now,
            updatedAt: now,
            version: 1
          },
          children: [
            {
              id: 4,
              pid: 3,
              label: '奖金池',
              percentage: 20,
              amount: 666.66,
              description: '奖金池',
              color: '#f56c6c',
              type: NodeType.NORMAL,
              metadata: {
                createdAt: now,
                updatedAt: now,
                version: 1
              },
              children: []
            },
            {
              id: 5,
              pid: 3,
              label: '可分配',
              percentage: 80,
              amount: 2666.64,
              description: '可分配部分',
              color: '#909399',
              type: NodeType.NORMAL,
              metadata: {
                createdAt: now,
                updatedAt: now,
                version: 1
              },
              children: [
                {
                  id: 6,
                  pid: 5,
                  label: '方案',
                  percentage: 20,
                  amount: 533.33,
                  description: '方案设计',
                  color: '#c71585',
                  type: NodeType.NORMAL,
                  metadata: {
                    createdAt: now,
                    updatedAt: now,
                    version: 1
                  },
                  children: []
                },
                {
                  id: 7,
                  pid: 5,
                  label: '规划',
                  percentage: 20,
                  amount: 533.33,
                  description: '规划设计',
                  color: '#c71585',
                  type: NodeType.NORMAL,
                  metadata: {
                    createdAt: now,
                    updatedAt: now,
                    version: 1
                  },
                  children: []
                },
                {
                  id: 8,
                  pid: 5,
                  label: '初步设计',
                  percentage: 20,
                  amount: 533.33,
                  description: '初步设计',
                  color: '#c71585',
                  type: NodeType.NORMAL,
                  metadata: {
                    createdAt: now,
                    updatedAt: now,
                    version: 1
                  },
                  children: []
                },
                {
                  id: 9,
                  pid: 5,
                  label: '施工',
                  percentage: 20,
                  amount: 533.33,
                  description: '施工设计',
                  color: '#c71585',
                  type: NodeType.NORMAL,
                  metadata: {
                    createdAt: now,
                    updatedAt: now,
                    version: 1
                  },
                  children: []
                },
                {
                  id: 10,
                  pid: 5,
                  label: '专篇',
                  percentage: 20,
                  amount: 533.33,
                  description: '专篇设计',
                  color: '#c71585',
                  type: NodeType.NORMAL,
                  metadata: {
                    createdAt: now,
                    updatedAt: now,
                    version: 1
                  },
                  children: []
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
    console.log('useOrgChart loadData called')
    if (!loadFromLocalStorage()) {
      console.log('No local storage data, loading sample data')
      loadSampleData()
    } else {
      console.log('Loaded from local storage:', treeData.value)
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
