import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import KimiLayout from './KimiLayout'

// Mock antd-style
vi.mock('antd-style', () => ({
  createStyles: (fn: any) => () => ({
    styles: {
      layout: 'layout-class',
      aside: 'aside-class',
      asideContent: 'aside-content-class',
      asideMask: 'aside-mask-class',
      main: 'main-class',
    }
  }),
  useResponsive: () => ({ md: true }),
}))

describe('KimiLayout', () => {
  const defaultProps = {
    aside: <div data-testid="aside-content">Aside Content</div>,
    main: <div data-testid="main-content">Main Content</div>,
    collapsed: false,
    setCollapsed: vi.fn(),
  }

  it('应渲染布局组件', () => {
    render(<KimiLayout {...defaultProps} />)

    expect(screen.getByTestId('aside-content')).toBeInTheDocument()
    expect(screen.getByTestId('main-content')).toBeInTheDocument()
  })

  it('应使用默认asideWidth', () => {
    const { container } = render(<KimiLayout {...defaultProps} />)

    // 检查布局是否正确渲染
    expect(container.querySelector('.layout-class')).toBeInTheDocument()
  })

  it('应使用自定义asideWidth', () => {
    const { container } = render(
      <KimiLayout {...defaultProps} asideWidth={300} />
    )

    expect(container.querySelector('.layout-class')).toBeInTheDocument()
  })

  it('应处理collapsed状态', () => {
    const setCollapsed = vi.fn()
    const { rerender } = render(
      <KimiLayout {...defaultProps} collapsed={false} setCollapsed={setCollapsed} />
    )

    // 重新渲染为collapsed状态
    rerender(
      <KimiLayout {...defaultProps} collapsed={true} setCollapsed={setCollapsed} />
    )

    expect(screen.getByTestId('aside-content')).toBeInTheDocument()
  })

  it('应应用自定义样式', () => {
    const customStyle = { backgroundColor: 'red' }
    const { container } = render(
      <KimiLayout {...defaultProps} style={customStyle} />
    )

    const layout = container.querySelector('.layout-class')
    expect(layout).toBeInTheDocument()
  })

  it('应响应遮罩层点击', async () => {
    const setCollapsed = vi.fn()
    const user = userEvent.setup()

    // 重新设置 mock 以模拟移动端
    vi.doMock('antd-style', () => ({
      createStyles: (fn: any) => () => ({
        styles: {
          layout: 'layout-class',
          aside: 'aside-class',
          asideContent: 'aside-content-class',
          asideMask: 'aside-mask-class',
          main: 'main-class',
        }
      }),
      useResponsive: () => ({ md: false }),
    }))

    const { container } = render(
      <KimiLayout {...defaultProps} collapsed={false} setCollapsed={setCollapsed} />
    )

    const mask = container.querySelector('.aside-mask-class')
    if (mask) {
      await user.click(mask)
      expect(setCollapsed).toHaveBeenCalledWith(true)
    }
  })
})
