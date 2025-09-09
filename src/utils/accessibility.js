// 无障碍访问支持
export class AccessibilityManager {
  constructor() {
    this.focusableElements = []
    this.currentFocusIndex = 0
    this.announcer = null
    this.keyboardNavigation = true
    this.screenReader = false
    this.highContrast = false
    this.fontSize = 'normal'

    this.init()
  }

  init() {
    this.setupAnnouncer()
    this.setupKeyboardNavigation()
    this.setupScreenReaderDetection()
    this.setupHighContrastDetection()
    this.setupFontSizeDetection()
  }

  // 设置屏幕阅读器公告
  setupAnnouncer() {
    this.announcer = document.createElement('div')
    this.announcer.setAttribute('aria-live', 'polite')
    this.announcer.setAttribute('aria-atomic', 'true')
    this.announcer.className = 'sr-only'
    this.announcer.style.cssText = `
      position: absolute;
      left: -10000px;
      width: 1px;
      height: 1px;
      overflow: hidden;
    `
    document.body.appendChild(this.announcer)
  }

  // 设置键盘导航
  setupKeyboardNavigation() {
    document.addEventListener('keydown', this.handleKeyboardNavigation.bind(this))
  }

  // 处理键盘导航
  handleKeyboardNavigation(event) {
    if (!this.keyboardNavigation) return

    const { key, ctrlKey, altKey, shiftKey } = event

    // Tab导航
    if (key === 'Tab') {
      this.handleTabNavigation(event)
      return
    }

    // 箭头键导航
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key)) {
      event.preventDefault()
      this.handleArrowNavigation(key)
      return
    }

    // 快捷键
    if (ctrlKey || altKey) {
      this.handleShortcuts(key, ctrlKey, altKey, shiftKey)
    }
  }

  // Tab导航处理
  handleTabNavigation(event) {
    const focusableElements = this.getFocusableElements()

    if (focusableElements.length === 0) return

    if (event.shiftKey) {
      // Shift + Tab (向后导航)
      this.currentFocusIndex = this.currentFocusIndex > 0
        ? this.currentFocusIndex - 1
        : focusableElements.length - 1
    } else {
      // Tab (向前导航)
      this.currentFocusIndex = this.currentFocusIndex < focusableElements.length - 1
        ? this.currentFocusIndex + 1
        : 0
    }

    focusableElements[this.currentFocusIndex]?.focus()
  }

  // 箭头键导航
  handleArrowNavigation(direction) {
    const currentElement = document.activeElement
    const focusableElements = this.getFocusableElements()

    if (!currentElement || focusableElements.length === 0) return

    const currentIndex = focusableElements.indexOf(currentElement)
    if (currentIndex === -1) return

    let nextIndex = currentIndex

    switch (direction) {
      case 'ArrowUp':
        nextIndex = Math.max(0, currentIndex - 1)
        break
      case 'ArrowDown':
        nextIndex = Math.min(focusableElements.length - 1, currentIndex + 1)
        break
      case 'ArrowLeft':
        nextIndex = Math.max(0, currentIndex - 1)
        break
      case 'ArrowRight':
        nextIndex = Math.min(focusableElements.length - 1, currentIndex + 1)
        break
    }

    if (nextIndex !== currentIndex) {
      focusableElements[nextIndex]?.focus()
    }
  }

  // 快捷键处理
  handleShortcuts(key, ctrlKey, altKey, shiftKey) {
    switch (key.toLowerCase()) {
      case 'h':
        if (ctrlKey) {
          event.preventDefault()
          this.announce('帮助信息已打开')
        }
        break
      case 's':
        if (ctrlKey) {
          event.preventDefault()
          this.announce('保存功能已触发')
        }
        break
      case 'z':
        if (ctrlKey) {
          event.preventDefault()
          this.announce(shiftKey ? '重做功能已触发' : '撤销功能已触发')
        }
        break
    }
  }

  // 获取可聚焦元素
  getFocusableElements() {
    const selector = `
      button:not([disabled]),
      [href],
      input:not([disabled]),
      select:not([disabled]),
      textarea:not([disabled]),
      [tabindex]:not([tabindex="-1"]),
      [contenteditable="true"]
    `

    return Array.from(document.querySelectorAll(selector))
      .filter(element => {
        const style = window.getComputedStyle(element)
        return style.display !== 'none' && style.visibility !== 'hidden'
      })
  }

  // 屏幕阅读器检测
  setupScreenReaderDetection() {
    // 检测屏幕阅读器
    const hasScreenReader = this.detectScreenReader()
    this.screenReader = hasScreenReader

    if (hasScreenReader) {
      document.body.classList.add('screen-reader-active')
    }
  }

  // 检测屏幕阅读器
  detectScreenReader() {
    // 检测常见的屏幕阅读器
    const screenReaderIndicators = [
      'NVDA',
      'JAWS',
      'VoiceOver',
      'TalkBack',
      'Orca'
    ]

    const userAgent = navigator.userAgent
    return screenReaderIndicators.some(indicator =>
      userAgent.includes(indicator)
    )
  }

  // 高对比度检测
  setupHighContrastDetection() {
    if (window.matchMedia) {
      const highContrastQuery = window.matchMedia('(prefers-contrast: high)')
      this.highContrast = highContrastQuery.matches

      if (this.highContrast) {
        document.body.classList.add('high-contrast')
      }

      highContrastQuery.addEventListener('change', (e) => {
        this.highContrast = e.matches
        document.body.classList.toggle('high-contrast', e.matches)
      })
    }
  }

  // 字体大小检测
  setupFontSizeDetection() {
    if (window.matchMedia) {
      const largeTextQuery = window.matchMedia('(prefers-reduced-motion: reduce)')
      const fontSizeQuery = window.matchMedia('(min-resolution: 2dppx)')

      if (largeTextQuery.matches) {
        this.fontSize = 'large'
        document.body.classList.add('large-text')
      }
    }
  }

  // 公告消息
  announce(message, priority = 'polite') {
    if (this.announcer) {
      this.announcer.setAttribute('aria-live', priority)
      this.announcer.textContent = message

      // 清除消息以便下次公告
      setTimeout(() => {
        this.announcer.textContent = ''
      }, 1000)
    }
  }

  // 设置焦点
  setFocus(element) {
    if (element && typeof element.focus === 'function') {
      element.focus()
      this.announce(`已聚焦到 ${this.getElementDescription(element)}`)
    }
  }

  // 获取元素描述
  getElementDescription(element) {
    const label = element.getAttribute('aria-label') ||
                  element.getAttribute('title') ||
                  element.textContent?.trim() ||
                  element.getAttribute('alt') ||
                  element.tagName.toLowerCase()

    return label
  }

  // 添加ARIA标签
  addAriaLabel(element, label) {
    element.setAttribute('aria-label', label)
  }

  // 设置ARIA描述
  addAriaDescription(element, description) {
    const id = `aria-description-${Date.now()}`
    element.setAttribute('aria-describedby', id)

    const descElement = document.createElement('div')
    descElement.id = id
    descElement.className = 'sr-only'
    descElement.textContent = description
    descElement.style.cssText = `
      position: absolute;
      left: -10000px;
      width: 1px;
      height: 1px;
      overflow: hidden;
    `

    element.parentNode?.insertBefore(descElement, element.nextSibling)
  }

  // 设置角色
  setRole(element, role) {
    element.setAttribute('role', role)
  }

  // 设置状态
  setState(element, state, value) {
    element.setAttribute(`aria-${state}`, value)
  }

  // 创建可访问的按钮
  createAccessibleButton(text, onClick, options = {}) {
    const button = document.createElement('button')
    button.textContent = text
    button.addEventListener('click', onClick)

    // 设置ARIA属性
    if (options.label) {
      this.addAriaLabel(button, options.label)
    }

    if (options.description) {
      this.addAriaDescription(button, options.description)
    }

    if (options.expanded !== undefined) {
      this.setState(button, 'expanded', options.expanded)
    }

    if (options.pressed !== undefined) {
      this.setState(button, 'pressed', options.pressed)
    }

    return button
  }

  // 创建可访问的列表
  createAccessibleList(items, options = {}) {
    const list = document.createElement(options.ordered ? 'ol' : 'ul')

    if (options.label) {
      this.addAriaLabel(list, options.label)
    }

    items.forEach((item, index) => {
      const listItem = document.createElement('li')
      listItem.textContent = item
      listItem.setAttribute('tabindex', '0')
      listItem.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          this.announce(`选择了第${index + 1}项: ${item}`)
        }
      })
      list.appendChild(listItem)
    })

    return list
  }

  // 启用/禁用键盘导航
  setKeyboardNavigation(enabled) {
    this.keyboardNavigation = enabled
    document.body.classList.toggle('keyboard-navigation', enabled)
  }

  // 获取无障碍状态
  getAccessibilityStatus() {
    return {
      screenReader: this.screenReader,
      keyboardNavigation: this.keyboardNavigation,
      highContrast: this.highContrast,
      fontSize: this.fontSize,
      focusableElements: this.getFocusableElements().length
    }
  }

  // 清理资源
  destroy() {
    if (this.announcer) {
      this.announcer.remove()
    }

    document.removeEventListener('keydown', this.handleKeyboardNavigation)
  }
}

// 单例实例
export const accessibilityManager = new AccessibilityManager()

// Vue 3 组合式API工具
export function useAccessibility() {
  return {
    announce: accessibilityManager.announce.bind(accessibilityManager),
    setFocus: accessibilityManager.setFocus.bind(accessibilityManager),
    addAriaLabel: accessibilityManager.addAriaLabel.bind(accessibilityManager),
    addAriaDescription: accessibilityManager.addAriaDescription.bind(accessibilityManager),
    setRole: accessibilityManager.setRole.bind(accessibilityManager),
    setState: accessibilityManager.setState.bind(accessibilityManager),
    createAccessibleButton: accessibilityManager.createAccessibleButton.bind(accessibilityManager),
    createAccessibleList: accessibilityManager.createAccessibleList.bind(accessibilityManager),
    getStatus: accessibilityManager.getAccessibilityStatus.bind(accessibilityManager)
  }
}

// 工具函数
export const a11yUtils = {
  // 检查元素是否可见
  isVisible: (element) => {
    const style = window.getComputedStyle(element)
    return style.display !== 'none' &&
           style.visibility !== 'hidden' &&
           style.opacity !== '0'
  },

  // 获取元素的文本内容
  getTextContent: (element) => {
    return element.textContent?.trim() ||
           element.getAttribute('aria-label') ||
           element.getAttribute('title') ||
           element.getAttribute('alt') ||
           ''
  },

  // 检查元素是否可聚焦
  isFocusable: (element) => {
    const tabIndex = element.getAttribute('tabindex')
    if (tabIndex === '-1') return false

    const tagName = element.tagName.toLowerCase()
    const focusableTags = ['a', 'button', 'input', 'select', 'textarea']

    return focusableTags.includes(tagName) ||
           tabIndex !== null ||
           element.hasAttribute('contenteditable')
  },

  // 生成唯一的ID
  generateId: (prefix = 'a11y') => {
    return `${prefix}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
  }
}
