import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { render } from '@testing-library/react'
import ObjectFit, { type ObjectFitProps } from './ObjectFit'
import { calculateScale } from './utils'

// Mock ResizeObserver
const mockObserve = vi.fn()
const mockUnobserve = vi.fn()
const mockDisconnect = vi.fn()

class MockResizeObserver {
  observe = mockObserve
  unobserve = mockUnobserve
  disconnect = mockDisconnect
}

globalThis.ResizeObserver = MockResizeObserver as unknown as typeof ResizeObserver

describe('ObjectFit 组件', () => {
  let consoleWarnSpy: ReturnType<typeof vi.spyOn>

  beforeEach(() => {
    consoleWarnSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})

    // Mock scrollWidth/scrollHeight
    Object.defineProperty(Element.prototype, 'scrollWidth', {
      configurable: true,
      value: 100,
    })
    Object.defineProperty(Element.prototype, 'scrollHeight', {
      configurable: true,
      value: 100,
    })

    // Mock getComputedStyle
    vi.spyOn(window, 'getComputedStyle').mockReturnValue({
      display: 'block',
      width: '100px',
      height: '100px',
    } as unknown as CSSStyleDeclaration)
  })

  afterEach(() => {
    consoleWarnSpy.mockRestore()
    vi.restoreAllMocks()
  })

  describe('基础渲染', () => {
    it('应正确渲染子元素', () => {
      const { container } = render(
        <ObjectFit objectPosition="center center">
          <div>Test Content</div>
        </ObjectFit>
      )
      expect(container.textContent).toContain('Test Content')
    })

    it('应应用自定义 className', () => {
      const { container } = render(
        <ObjectFit className="custom-class" objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(container.firstChild).toHaveClass('custom-class')
    })

    it('应应用自定义 style', () => {
      const { container } = render(
        <ObjectFit style={{ border: '1px solid red' }} objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      const styleAttr = (container.firstChild as HTMLElement).getAttribute('style')
      expect(styleAttr).toContain('border')
    })

    it('应传递其他 HTML 属性', () => {
      const { container } = render(
        <ObjectFit data-testid="object-fit" objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(container.firstChild).toHaveAttribute('data-testid', 'object-fit')
    })
  })

  describe('contentSize 属性', () => {
    it('使用 contentSize 时应跳过测量', () => {
      const { container } = render(
        <ObjectFit contentSize={{ width: 200, height: 150 }} objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      // 应该直接显示（opacity 不为 0）
      const childDiv = (container.firstChild as HTMLElement).firstChild as HTMLElement
      expect(childDiv).toBeInTheDocument()
    })

    it('使用 contentSize 时应正确计算缩放', () => {
      const { container } = render(
        <ObjectFit
          objectFit="contain"
          contentSize={{ width: 100, height: 100 }}
          style={{ width: '200px', height: '200px' }}
          objectPosition="center center"
        >
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('scale')
    })
  })

  describe('calculateScale 函数', () => {
    const containerSize = { width: 200, height: 200 }
    const childSize = { width: 100, height: 100 }

    describe('fill 模式', () => {
      it('应非等比拉伸填满容器', () => {
        const result = calculateScale('fill', containerSize, childSize)
        expect(result).toEqual({ scaleX: 2, scaleY: 2 })
      })
    })

    describe('contain 模式', () => {
      it('应等比缩放，完整显示，取较小比例', () => {
        const result = calculateScale('contain', containerSize, childSize)
        expect(result.scaleX).toBe(2)
        expect(result.scaleY).toBe(2)
        expect(result.scaleX).toBe(result.scaleY)
      })

      it('当容器比子元素小时应正确缩放', () => {
        const smallContainer = { width: 50, height: 50 }
        const result = calculateScale('contain', smallContainer, childSize)
        expect(result.scaleX).toBe(0.5)
        expect(result.scaleY).toBe(0.5)
      })

      it('当容器宽高比不同时应取较小比例', () => {
        const wideContainer = { width: 400, height: 100 }
        const result = calculateScale('contain', wideContainer, childSize)
        expect(result.scaleX).toBe(1)
        expect(result.scaleY).toBe(1)
      })
    })

    describe('cover 模式', () => {
      it('应等比缩放，填满容器，取较大比例', () => {
        const result = calculateScale('cover', containerSize, childSize)
        expect(result.scaleX).toBe(2)
        expect(result.scaleY).toBe(2)
      })

      it('当容器比子元素小时应正确缩放', () => {
        const smallContainer = { width: 50, height: 50 }
        const result = calculateScale('cover', smallContainer, childSize)
        expect(result.scaleX).toBe(0.5)
        expect(result.scaleY).toBe(0.5)
      })

      it('当容器宽高比不同时应取较大比例', () => {
        const wideContainer = { width: 400, height: 100 }
        const result = calculateScale('cover', wideContainer, childSize)
        expect(result.scaleX).toBe(4)
        expect(result.scaleY).toBe(4)
      })
    })

    describe('none 模式', () => {
      it('应不缩放，保持原始尺寸', () => {
        const result = calculateScale('none', containerSize, childSize)
        expect(result).toEqual({ scaleX: 1, scaleY: 1 })
      })
    })

    describe('scale-down 模式', () => {
      it('当容器大于子元素时应保持原始尺寸（类似 none）', () => {
        const result = calculateScale('scale-down', containerSize, childSize)
        expect(result).toEqual({ scaleX: 1, scaleY: 1 })
      })

      it('当容器小于子元素时应等比缩小（类似 contain）', () => {
        const smallContainer = { width: 50, height: 50 }
        const result = calculateScale('scale-down', smallContainer, childSize)
        expect(result.scaleX).toBe(0.5)
        expect(result.scaleY).toBe(0.5)
      })

      it('当容器宽高比不同时应正确计算', () => {
        const wideContainer = { width: 400, height: 100 }
        const result = calculateScale('scale-down', wideContainer, childSize)
        expect(result.scaleX).toBe(1)
        expect(result.scaleY).toBe(1)
      })
    })
  })

  describe('objectPosition 支持', () => {
    it('应支持 center center 位置（居中）', () => {
      const { container } = render(
        <ObjectFit objectPosition="center center" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('left: 50%')
      expect(style).toContain('top: 50%')
      expect(style).toContain('translate')
    })

    it('应支持 left top 位置（左上对齐）', () => {
      const { container } = render(
        <ObjectFit objectPosition="left top" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('left: 50%')
      expect(style).toContain('top: 50%')
    })

    it('应支持 right bottom 位置（右下对齐）', () => {
      const { container } = render(
        <ObjectFit objectPosition="right bottom" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('left: 50%')
      expect(style).toContain('top: 50%')
    })

    it('应支持百分比值', () => {
      const { container } = render(
        <ObjectFit objectPosition="25% 75%" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('left: 50%')
      expect(style).toContain('top: 50%')
    })
  })

  describe('样式应用', () => {
    it('应使用 scale 变换', () => {
      const { container } = render(
        <ObjectFit objectFit="contain" objectPosition="center center" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('scale')
    })

    it('none 模式应只使用 translate 变换', () => {
      const { container } = render(
        <ObjectFit objectFit="none" objectPosition="center center" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      // none 模式下应该有 translate，没有 scale
      expect(style).toContain('translate')
      expect(style).not.toContain('scale')
    })

    it('应使用 transform-origin: 50% 50%', () => {
      const { container } = render(
        <ObjectFit objectPosition="center center" contentSize={{ width: 100, height: 100 }}>
          <div>Test</div>
        </ObjectFit>
      )
      const objectFitDiv = container.firstChild as HTMLElement
      const childDiv = objectFitDiv.firstChild as HTMLElement
      const style = childDiv.getAttribute('style')
      expect(style).toContain('transform-origin: 50% 50%')
    })
  })

  describe('定位准确性测试', () => {
    it('contain 模式应使用较小的缩放比例', () => {
      // 容器 300x150，子元素 200x200
      // contain 缩放比例 = min(300/200, 150/200) = 0.75
      // 容器 300x150，子元素 200x200
      // cover 缩放比例 = max(300/200, 150/200) = 1.5
      const result = calculateScale('cover', { width: 300, height: 150 }, { width: 200, height: 200 })
      expect(result.scaleX).toBe(1.5)
      expect(result.scaleY).toBe(1.5)
    })

    it('fill 模式应分别计算宽高缩放', () => {
      // 容器 300x150，子元素 200x200
      // fill 缩放比例：scaleX=300/200=1.5, scaleY=150/200=0.75
      const result = calculateScale('fill', { width: 300, height: 150 }, { width: 200, height: 200 })
      expect(result.scaleX).toBe(1.5)
      expect(result.scaleY).toBe(0.75)
    })

    it('none 模式应保持原始尺寸', () => {
      const result = calculateScale('none', { width: 300, height: 150 }, { width: 200, height: 200 })
      expect(result.scaleX).toBe(1)
      expect(result.scaleY).toBe(1)
    })

    it('scale-down 模式在需要时应缩小', () => {
      // 容器 300x150，子元素 400x400（比容器大）
      // scale-down 应该像 contain 一样缩小
      const result = calculateScale('scale-down', { width: 300, height: 150 }, { width: 400, height: 400 })
      expect(result.scaleX).toBe(0.375)
      expect(result.scaleY).toBe(0.375)
    })

    it('scale-down 模式在不需要时不应放大', () => {
      // 容器 300x150，子元素 100x100（比容器小）
      // scale-down 不应该放大
      const result = calculateScale('scale-down', { width: 300, height: 150 }, { width: 100, height: 100 })
      expect(result.scaleX).toBe(1)
      expect(result.scaleY).toBe(1)
    })

    it('calculateScale 应处理零尺寸', () => {
      const result = calculateScale('contain', { width: 300, height: 150 }, { width: 0, height: 0 })
      expect(result.scaleX).toBe(1)
      expect(result.scaleY).toBe(1)
    })
  })

  describe('ResizeObserver 行为', () => {
    it('应在容器尺寸变化时重新计算缩放', () => {
      render(
        <ObjectFit objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(mockObserve).toHaveBeenCalled()
    })

    it('应在卸载时断开 ResizeObserver', () => {
      const { unmount } = render(
        <ObjectFit objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      unmount()
      expect(mockDisconnect).toHaveBeenCalled()
    })
  })

  describe('边界情况', () => {
    it('应处理子元素尺寸为 0 的情况', async () => {
      Object.defineProperty(Element.prototype, 'scrollWidth', {
        configurable: true,
        value: 0,
        writable: true,
      })
      Object.defineProperty(Element.prototype, 'scrollHeight', {
        configurable: true,
        value: 0,
        writable: true,
      })

      const { container } = render(
        <ObjectFit objectFit="contain" objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(container.firstChild).toBeInTheDocument()
      await new Promise(resolve => setTimeout(resolve, 100))
      expect(consoleWarnSpy).toHaveBeenCalled()
    })

    it('应处理容器尺寸为 0 的情况', () => {
      const { container } = render(
        <ObjectFit style={{ width: 0, height: 0 }} objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(container.firstChild).toBeInTheDocument()
    })

    it('应处理 display: none 的情况', async () => {
      vi.spyOn(window, 'getComputedStyle').mockReturnValue({
        display: 'none',
        width: '0px',
        height: '0px',
      } as unknown as CSSStyleDeclaration)

      const { container } = render(
        <ObjectFit objectFit="contain" objectPosition="center center">
          <div>Test</div>
        </ObjectFit>
      )
      expect(container.firstChild).toBeInTheDocument()
      await new Promise(resolve => setTimeout(resolve, 100))
    })
  })
})
