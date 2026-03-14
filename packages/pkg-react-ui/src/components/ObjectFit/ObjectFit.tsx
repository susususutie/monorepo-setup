import { type ReactNode, useEffect, useRef, useState, useCallback, useMemo } from 'react'
import { calculateScale } from './utils'

export type ObjectFitValue = 'contain' | 'cover' | 'fill' | 'none' | 'scale-down'

// CSS object-position 支持关键字和百分比
export type ObjectPositionValue =
  | 'center'
  | 'top'
  | 'bottom'
  | 'left'
  | 'right'
  | 'top left'
  | 'top center'
  | 'top right'
  | 'center left'
  | 'center center'
  | 'center right'
  | 'bottom left'
  | 'bottom center'
  | 'bottom right'
  | 'left top'
  | 'left center'
  | 'left bottom'
  | 'right top'
  | 'right center'
  | 'right bottom'
  | (string & {})

export type ObjectFitProps = {
  className?: string
  style?: React.CSSProperties
  objectFit?: ObjectFitValue
  objectPosition?: ObjectPositionValue
  /** 声明式内容尺寸，提供时跳过自动测量 */
  contentSize?: { width: number; height: number }
  /** 子组件的 key，用于检测子组件完全替换时重新测量 */
  childKey?: string | number
  children: ReactNode
} & React.HTMLAttributes<HTMLDivElement>

// 状态机类型
type MeasureState = 'initial' | 'measuring' | 'ready' | 'updating' | 'uncalculable'

/**
 * 判定子元素尺寸是否可计算（简化版）
 * 必要条件：
 * - 存在实际 DOM 节点（非 null/Fragment）
 * - scrollWidth > 0 && scrollHeight > 0
 * - display !== 'none'
 */
function isContentSizeCalculable(element: HTMLElement | null): boolean {
  if (!element) return false

  const style = window.getComputedStyle(element)

  // 检查 display: none
  if (style.display === 'none') return false

  // 检查尺寸是否为 0（无内容或未加载）
  if (element.scrollWidth === 0 || element.scrollHeight === 0) return false

  return true
}

/**
 * 输出结构化警告
 */
function warnUncalculableContent(componentName: string, reason: string): void {
  console.warn(
    `[${componentName}] 内容尺寸不可计算: ${reason}\n` +
      '建议解决方案:\n' +
      '1. 提供 contentSize 属性声明内容尺寸\n' +
      '2. 确保子组件有确定的宽高（非百分比、非 flex:1）'
  )
}

/**
 * ObjectFit 组件 - 实现类似 CSS object-fit 的效果, 支持任意 React 元素
 *
 * 实现原理：
 * 1. 容器设置 position: relative 作为定位上下文
 * 2. 子元素设置 position: absolute，通过 left/top 和 margin 实现 object-position 定位
 * 3. 通过 transform: scale() 实现 object-fit 缩放效果
 * 4. transform-origin 始终为 0 0（左上角），因为定位已经通过 margin 处理
 */
export default function ObjectFit(props: ObjectFitProps) {
  const {
    className,
    style,
    objectFit = 'contain',
    objectPosition = 'center center',
    contentSize,
    childKey,
    children,
    ...rest
  } = props

  const containerRef = useRef<HTMLDivElement>(null)
  const childRef = useRef<HTMLDivElement>(null)
  const prevChildKeyRef = useRef(childKey)

  // 状态机
  const [measureState, setMeasureState] = useState<MeasureState>(
    contentSize ? 'ready' : 'initial'
  )

  // 子元素尺寸（优先使用 contentSize）
  const [childSize, setChildSize] = useState<{ width: number; height: number } | null>(
    contentSize ?? null
  )

  // 容器尺寸
  const [containerSize, setContainerSize] = useState<{ width: number; height: number } | null>(null)

  // 防抖计时器
  const debounceTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const maxWaitTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const stateTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const isMountedRef = useRef(true)

  /**
   * 稳定性验证：16ms内连续变化超过3次即判定为不稳定
   */
  const verifySizeStability = useCallback(async (
    element: HTMLElement
  ): Promise<{ width: number; height: number } | null> => {
    const maxChanges = 3
    const interval = 16
    let changeCount = 0

    let lastWidth = element.scrollWidth
    let lastHeight = element.scrollHeight

    for (let i = 0; i < maxChanges; i++) {
      if (!isMountedRef.current) return null

      await new Promise(resolve => setTimeout(resolve, interval))

      const currentWidth = element.scrollWidth
      const currentHeight = element.scrollHeight

      if (currentWidth !== lastWidth || currentHeight !== lastHeight) {
        changeCount++
        lastWidth = currentWidth
        lastHeight = currentHeight

        if (changeCount >= maxChanges) {
          return null
        }
      }
    }

    return { width: lastWidth, height: lastHeight }
  }, [])

  // 执行测量
  const performMeasure = useCallback(async () => {
    const child = childRef.current
    if (!child) return

    if (contentSize) {
      setChildSize(contentSize)
      setMeasureState('ready')
      return
    }

    if (!isContentSizeCalculable(child)) {
      setMeasureState('uncalculable')
      warnUncalculableContent('ObjectFit', '子元素尺寸不可计算')
      return
    }

    const stableSize = await verifySizeStability(child)

    if (!stableSize) {
      setMeasureState('uncalculable')
      warnUncalculableContent('ObjectFit', '子元素尺寸不稳定')
      return
    }

    const { width, height } = stableSize

    if (width === 0 || height === 0) {
      setMeasureState('uncalculable')
      warnUncalculableContent('ObjectFit', '子元素尺寸为 0')
      return
    }

    setChildSize({ width, height })
    setMeasureState(prev => (prev === 'initial' ? 'ready' : 'updating'))

    if (stateTimeoutRef.current) {
      clearTimeout(stateTimeoutRef.current)
    }
    stateTimeoutRef.current = setTimeout(() => {
      if (isMountedRef.current) {
        setMeasureState('ready')
      }
    }, 50)
  }, [contentSize, verifySizeStability])

  // 防抖测量
  const debouncedMeasure = useCallback(() => {
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current)
    }

    if (maxWaitTimerRef.current) {
      clearTimeout(maxWaitTimerRef.current)
      maxWaitTimerRef.current = null
    }

    setMeasureState(prev => (prev === 'ready' ? 'updating' : prev))

    debounceTimerRef.current = setTimeout(() => {
      debounceTimerRef.current = null
      void performMeasure()
    }, 150)

    maxWaitTimerRef.current = setTimeout(() => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current)
        debounceTimerRef.current = null
      }
      maxWaitTimerRef.current = null
      void performMeasure()
    }, 500)
  }, [performMeasure])

  // 监听 childKey 变化
  useEffect(() => {
    if (childKey !== undefined && childKey !== prevChildKeyRef.current) {
      prevChildKeyRef.current = childKey
      if (!contentSize) {
        setMeasureState('initial')
        setChildSize(null)
        setTimeout(() => {
          if (isMountedRef.current) {
            setMeasureState('measuring')
            void performMeasure()
          }
        }, 0)
      }
    }
  }, [childKey, contentSize, performMeasure])

  // 监听容器尺寸变化
  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const observer = new ResizeObserver(entries => {
      for (const entry of entries) {
        // 使用 contentRect 获取 content box 尺寸（不包含 padding）
        // 子元素应该在 content box 内定位和缩放
        const { width, height } = entry.contentRect
        setContainerSize({ width, height })

        if (!contentSize) {
          debouncedMeasure()
        }
      }
    })

    observer.observe(container)

    if (!contentSize) {
      setMeasureState('measuring')
      void performMeasure()
    }

    return () => {
      isMountedRef.current = false
      observer.disconnect()
      if (debounceTimerRef.current) clearTimeout(debounceTimerRef.current)
      if (maxWaitTimerRef.current) clearTimeout(maxWaitTimerRef.current)
      if (stateTimeoutRef.current) clearTimeout(stateTimeoutRef.current)
    }
  }, [contentSize, debouncedMeasure, performMeasure])

  // 监听子元素变化
  useEffect(() => {
    if (contentSize) return

    const child = childRef.current
    if (!child) return

    const observer = new MutationObserver(mutations => {
      const shouldMeasure = mutations.some(mutation => {
        if (mutation.type === 'childList' || mutation.type === 'characterData') {
          return true
        }
        const attr = mutation.attributeName
        return attr === 'style' || attr === 'class' || attr === 'width' || attr === 'height'
      })

      if (shouldMeasure) {
        debouncedMeasure()
      }
    })

    observer.observe(child, {
      attributes: true,
      attributeFilter: ['style', 'class', 'width', 'height'],
      childList: true,
      subtree: true,
      characterData: true,
    })

    return () => {
      observer.disconnect()
    }
  }, [contentSize, debouncedMeasure])

  // 计算缩放比例
  const scale = useMemo(() => {
    if (!containerSize || !childSize) return { scaleX: 1, scaleY: 1 }
    return calculateScale(objectFit, containerSize, childSize)
  }, [objectFit, containerSize, childSize])

  // 解析 object-position
  const position = useMemo(() => parseObjectPosition(objectPosition), [objectPosition])

  // 计算子元素样式
  const childStyle = useMemo<React.CSSProperties>(() => {
    const baseStyle: React.CSSProperties = {
      position: 'absolute',
      willChange: measureState === 'updating' ? 'transform' : 'auto',
    }

    if (measureState === 'uncalculable') {
      return baseStyle
    }

    // 解析 position 百分比值
    const parsePercent = (val: string): number => {
      if (val === '0%') return 0
      if (val === '50%') return 50
      if (val === '100%') return 100
      const match = val.match(/(\d+)%/)
      return match ? parseInt(match[1], 10) : 50
    }

    const xPercent = parsePercent(position.x)
    const yPercent = parsePercent(position.y)

    // 计算子元素在容器中的位置
    // object-position: x y 表示子元素的 (x, y) 点与容器的 (x, y) 点对齐
    //
    // CSS object-fit/object-position 的行为：
    // 1. 子元素首先进行缩放（以元素中心为原点）
    // 2. 然后将缩放后的子元素的 (x%, y%) 点与容器的 (x%, y%) 点对齐
    //
    // 实现方式：
    // - 子元素使用 position: absolute，left: 50%, top: 50% 将子元素中心对齐到容器中心
    // - 使用 transform: translate(-50%, -50%) 将子元素中心点移回自身中心
    // - 使用 transform: scale() 进行缩放（以中心为原点）
    // - 使用额外的 translate 偏移实现 object-position 定位
    //
    // 关键计算：
    // 子元素原始尺寸：childWidth, childHeight
    // 缩放后尺寸：scaledWidth = childWidth * scaleX, scaledHeight = childHeight * scaleY
    //
    // 当 object-position: 50% 50% (center center) 时：
    //   子元素中心与容器中心对齐，不需要额外偏移
    //   偏移 = 0, 0
    //
    // 当 object-position: 0% 0% (left top) 时：
    //   子元素左上角与容器左上角对齐
    //   子元素中心需要向左上方移动：(containerWidth - scaledWidth) / 2, (containerHeight - scaledHeight) / 2
    //
    // 当 object-position: 100% 100% (right bottom) 时：
    //   子元素右下角与容器右下角对齐
    //   子元素中心需要向右下方移动：-(containerWidth - scaledWidth) / 2, -(containerHeight - scaledHeight) / 2
    //
    // 通用公式：
    //   offsetX = (0.5 - xPercent/100) * (containerWidth - scaledWidth)
    //   offsetY = (0.5 - yPercent/100) * (containerHeight - scaledHeight)

    const scaleStr = `scale(${scale.scaleX.toString()}, ${scale.scaleY.toString()})`

    // 计算 translate 偏移（相对于中心点的偏移）
    let offsetX = 0
    let offsetY = 0

    if (containerSize && childSize) {
      const scaledWidth = childSize.width * scale.scaleX
      const scaledHeight = childSize.height * scale.scaleY

      // 从 center center 位置开始计算偏移
      const baseOffsetX = (containerSize.width - scaledWidth) / 2
      const baseOffsetY = (containerSize.height - scaledHeight) / 2

      // 根据 object-position 调整
      offsetX = baseOffsetX - (xPercent / 100) * (containerSize.width - scaledWidth)
      offsetY = baseOffsetY - (yPercent / 100) * (containerSize.height - scaledHeight)
    }

    const translateStr = `translate(calc(-50% + ${offsetX.toString()}px), calc(-50% + ${offsetY.toString()}px))`

    return {
      ...baseStyle,
      left: '50%',
      top: '50%',
      width: childSize ? `${childSize.width.toString()}px` : 'auto',
      height: childSize ? `${childSize.height.toString()}px` : 'auto',
      transform: objectFit === 'none' ? translateStr : `${translateStr} ${scaleStr}`,
      transformOrigin: '50% 50%',
    }
  }, [measureState, position, childSize, scale, objectFit, containerSize])

  // 容器样式
  const containerStyle: React.CSSProperties = {
    position: 'relative',
    overflow: 'hidden',
    contain: 'strict',
    ...style,
  }

  // 根据状态设置子元素可见性
  const childVisibilityStyle: React.CSSProperties = {
    opacity: measureState === 'initial' || measureState === 'measuring' ? 0 : 1,
    transition: 'opacity 0.15s ease-out',
  }

  // Debug output
  console.log('[ObjectFit Render]', {
    objectFit,
    objectPosition,
    measureState,
    containerSize,
    childSize,
    scale,
    childStyle: { ...childStyle, ...childVisibilityStyle }
  })

  return (
    <div className={className} style={containerStyle} {...rest} ref={containerRef}>
      <div ref={childRef} style={{ ...childStyle, ...childVisibilityStyle }}>
        {children}
      </div>
    </div>
  )
}

/**
 * 解析 object-position 字符串
 * 输入格式：<horizontal> <vertical>（必须提供两个值）
 * 关键字映射：left/top = 0%, center = 50%, right/bottom = 100%
 */
function parseObjectPosition(position: string): { x: string; y: string } {
  const parts = position.trim().split(/\s+/)

  if (parts.length < 2) {
    console.warn('[ObjectFit] object-position 必须提供两个值')
    return { x: '50%', y: '50%' }
  }

  const [horizontal, vertical] = parts

  return {
    x: parsePositionValue(horizontal, '50%'),
    y: parsePositionValue(vertical, '50%'),
  }
}

/**
 * 解析位置值为 CSS 值
 */
function parsePositionValue(value: string, defaultValue: string): string {
  if (!value) return defaultValue
  if (value === 'left' || value === 'top') return '0%'
  if (value === 'center') return '50%'
  if (value === 'right' || value === 'bottom') return '100%'
  if (value.includes('%')) return value
  return defaultValue
}


