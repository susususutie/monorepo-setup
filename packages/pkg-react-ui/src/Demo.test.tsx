import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Demo from './Demo'

// Mock antd-style
vi.mock('antd-style', () => ({
  createStyles: () => () => ({
    styles: {
      container: 'container-class',
      header: 'header-class',
      content: 'content-class',
      actions: 'actions-class',
      card: 'card-class',
    }
  }),
}))

describe('Demo', () => {
  it('应渲染Demo组件', () => {
    render(<Demo />)

    expect(screen.getByText('🎨 Antd-Style 组件示例')).toBeInTheDocument()
    expect(screen.getByText('这是一个使用 antd-style 创建的组件模版')).toBeInTheDocument()
  })

  it('应渲染特性列表', () => {
    render(<Demo />)

    expect(screen.getByText('💡 特性展示')).toBeInTheDocument()
    expect(screen.getByText('🎯 类型安全的样式编写')).toBeInTheDocument()
    expect(screen.getByText('🎨 自动主题适配（亮色/暗色）')).toBeInTheDocument()
    expect(screen.getByText('📱 响应式设计支持')).toBeInTheDocument()
    expect(screen.getByText('⚡ 运行时样式优化')).toBeInTheDocument()
    expect(screen.getByText('🔧 与 Ant Design Token 深度集成')).toBeInTheDocument()
  })

  it('应渲染操作按钮', () => {
    render(<Demo />)

    expect(screen.getByText('点赞')).toBeInTheDocument()
    expect(screen.getByText('收藏')).toBeInTheDocument()
    expect(screen.getByText('关注')).toBeInTheDocument()
  })

  it('应响应按钮点击', async () => {
    const consoleSpy = vi.spyOn(console, 'log').mockImplementation(() => {})
    const user = userEvent.setup()

    render(<Demo />)

    const likeButton = screen.getByText('点赞')
    await user.click(likeButton)

    expect(consoleSpy).toHaveBeenCalledWith('执行操作: 点赞')

    const favoriteButton = screen.getByText('收藏')
    await user.click(favoriteButton)

    expect(consoleSpy).toHaveBeenCalledWith('执行操作: 收藏')

    const followButton = screen.getByText('关注')
    await user.click(followButton)

    expect(consoleSpy).toHaveBeenCalledWith('执行操作: 关注')

    consoleSpy.mockRestore()
  })

  it('应渲染介绍文本', () => {
    render(<Demo />)

    expect(screen.getByText(/antd-style 是一个基于 CSS-in-JS 的样式解决方案/)).toBeInTheDocument()
  })
})
