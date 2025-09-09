// 性能优化工具
export class PerformanceOptimizer {
  constructor() {
    this.observers = new Map()
    this.throttleTimers = new Map()
    this.debounceTimers = new Map()
  }

  // 防抖函数
  debounce(func, delay) {
    const key = func.toString()
    return (...args) => {
      if (this.debounceTimers.has(key)) {
        clearTimeout(this.debounceTimers.get(key))
      }
      this.debounceTimers.set(key, setTimeout(() => {
        func.apply(this, args)
        this.debounceTimers.delete(key)
      }, delay))
    }
  }

  // 节流函数
  throttle(func, delay) {
    const key = func.toString()
    return (...args) => {
      if (!this.throttleTimers.has(key)) {
        func.apply(this, args)
        this.throttleTimers.set(key, setTimeout(() => {
          this.throttleTimers.delete(key)
        }, delay))
      }
    }
  }

  // 虚拟滚动
  createVirtualScroll(container, itemHeight, items, renderItem) {
    const containerHeight = container.clientHeight
    const visibleCount = Math.ceil(containerHeight / itemHeight)
    const bufferSize = Math.min(5, Math.floor(visibleCount / 2))

    let scrollTop = 0
    let startIndex = 0
    let endIndex = Math.min(startIndex + visibleCount + bufferSize, items.length)

    const updateVisibleItems = () => {
      const newStartIndex = Math.max(0, Math.floor(scrollTop / itemHeight) - bufferSize)
      const newEndIndex = Math.min(items.length, newStartIndex + visibleCount + bufferSize * 2)

      if (newStartIndex !== startIndex || newEndIndex !== endIndex) {
        startIndex = newStartIndex
        endIndex = newEndIndex

        const visibleItems = items.slice(startIndex, endIndex)
        const offsetY = startIndex * itemHeight

        container.innerHTML = ''
        const wrapper = document.createElement('div')
        wrapper.style.transform = `translateY(${offsetY}px)`

        visibleItems.forEach((item, index) => {
          const element = renderItem(item, startIndex + index)
          wrapper.appendChild(element)
        })

        container.appendChild(wrapper)
      }
    }

    container.addEventListener('scroll', this.throttle(updateVisibleItems, 16))
    updateVisibleItems()

    return {
      updateItems: (newItems) => {
        items = newItems
        updateVisibleItems()
      },
      destroy: () => {
        container.removeEventListener('scroll', updateVisibleItems)
      }
    }
  }

  // 懒加载
  createLazyLoader(options = {}) {
    const {
      root = null,
      rootMargin = '50px',
      threshold = 0.1,
      onIntersect = () => {},
      onLeave = () => {}
    } = options

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            onIntersect(entry.target, entry)
          } else {
            onLeave(entry.target, entry)
          }
        })
      },
      { root, rootMargin, threshold }
    )

    return {
      observe: (element) => observer.observe(element),
      unobserve: (element) => observer.unobserve(element),
      disconnect: () => observer.disconnect()
    }
  }

  // 内存管理
  createMemoryManager() {
    const cache = new Map()
    const maxSize = 100
    const accessCount = new Map()

    return {
      set: (key, value) => {
        if (cache.size >= maxSize) {
          // LRU淘汰策略
          const leastUsed = Array.from(accessCount.entries())
            .sort((a, b) => a[1] - b[1])[0]

          cache.delete(leastUsed[0])
          accessCount.delete(leastUsed[0])
        }

        cache.set(key, value)
        accessCount.set(key, 0)
      },

      get: (key) => {
        if (cache.has(key)) {
          accessCount.set(key, accessCount.get(key) + 1)
          return cache.get(key)
        }
        return null
      },

      clear: () => {
        cache.clear()
        accessCount.clear()
      },

      size: () => cache.size
    }
  }

  // 性能监控
  createPerformanceMonitor() {
    const metrics = {
      renderTime: [],
      memoryUsage: [],
      nodeCount: []
    }

    const measureRenderTime = (fn) => {
      const start = performance.now()
      const result = fn()
      const end = performance.now()

      metrics.renderTime.push(end - start)

      // 保持最近100次记录
      if (metrics.renderTime.length > 100) {
        metrics.renderTime.shift()
      }

      return result
    }

    const getMemoryUsage = () => {
      if (performance.memory) {
        const usage = {
          used: performance.memory.usedJSHeapSize,
          total: performance.memory.totalJSHeapSize,
          limit: performance.memory.jsHeapSizeLimit,
          timestamp: Date.now()
        }

        metrics.memoryUsage.push(usage)

        if (metrics.memoryUsage.length > 100) {
          metrics.memoryUsage.shift()
        }

        return usage
      }
      return null
    }

    const getAverageRenderTime = () => {
      if (metrics.renderTime.length === 0) return 0
      return metrics.renderTime.reduce((sum, time) => sum + time, 0) / metrics.renderTime.length
    }

    const getMemoryTrend = () => {
      if (metrics.memoryUsage.length < 2) return 'stable'

      const recent = metrics.memoryUsage.slice(-5)
      const trend = recent.reduce((sum, usage, index) => {
        if (index === 0) return 0
        return sum + (usage.used - recent[index - 1].used)
      }, 0)

      if (trend > 1024 * 1024) return 'increasing' // 1MB
      if (trend < -1024 * 1024) return 'decreasing'
      return 'stable'
    }

    return {
      measureRenderTime,
      getMemoryUsage,
      getAverageRenderTime,
      getMemoryTrend,
      metrics
    }
  }

  // 批量操作
  createBatchProcessor() {
    const queue = []
    let isProcessing = false
    let processingTimer = null

    const processBatch = async () => {
      if (isProcessing || queue.length === 0) return

      isProcessing = true
      const batch = queue.splice(0, 10) // 每次处理10个操作

      try {
        await Promise.all(batch.map(operation => operation()))
      } catch (error) {
        console.error('批量处理错误:', error)
      }

      isProcessing = false

      if (queue.length > 0) {
        processingTimer = setTimeout(processBatch, 16) // 60fps
      }
    }

    return {
      add: (operation) => {
        queue.push(operation)
        if (!processingTimer) {
          processingTimer = setTimeout(processBatch, 16)
        }
      },

      clear: () => {
        queue.length = 0
        if (processingTimer) {
          clearTimeout(processingTimer)
          processingTimer = null
        }
      },

      size: () => queue.length
    }
  }

  // 清理资源
  destroy() {
    // 清理所有定时器
    this.throttleTimers.forEach(timer => clearTimeout(timer))
    this.debounceTimers.forEach(timer => clearTimeout(timer))
    this.throttleTimers.clear()
    this.debounceTimers.clear()

    // 清理观察者
    this.observers.forEach(observer => observer.disconnect())
    this.observers.clear()
  }
}

// 单例实例
export const performanceOptimizer = new PerformanceOptimizer()

// Vue 3 组合式API工具
export function usePerformance() {
  const monitor = performanceOptimizer.createPerformanceMonitor()
  const memoryManager = performanceOptimizer.createMemoryManager()
  const batchProcessor = performanceOptimizer.createBatchProcessor()

  return {
    monitor,
    memoryManager,
    batchProcessor,
    debounce: performanceOptimizer.debounce.bind(performanceOptimizer),
    throttle: performanceOptimizer.throttle.bind(performanceOptimizer)
  }
}

// 工具函数
export const utils = {
  // 格式化文件大小
  formatFileSize: (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  },

  // 格式化时间
  formatTime: (ms) => {
    if (ms < 1000) return `${ms.toFixed(2)}ms`
    if (ms < 60000) return `${(ms / 1000).toFixed(2)}s`
    return `${(ms / 60000).toFixed(2)}m`
  },

  // 深拷贝
  deepClone: (obj) => {
    if (obj === null || typeof obj !== 'object') return obj
    if (obj instanceof Date) return new Date(obj.getTime())
    if (obj instanceof Array) return obj.map(item => utils.deepClone(item))
    if (typeof obj === 'object') {
      const clonedObj = {}
      for (const key in obj) {
        if (obj.hasOwnProperty(key)) {
          clonedObj[key] = utils.deepClone(obj[key])
        }
      }
      return clonedObj
    }
  },

  // 生成唯一ID
  generateId: () => {
    return Date.now().toString(36) + Math.random().toString(36).substr(2)
  },

  // 检查是否为移动设备
  isMobile: () => {
    return /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
  },

  // 检查是否支持WebGL
  supportsWebGL: () => {
    try {
      const canvas = document.createElement('canvas')
      return !!(window.WebGLRenderingContext && canvas.getContext('webgl'))
    } catch (e) {
      return false
    }
  }
}
