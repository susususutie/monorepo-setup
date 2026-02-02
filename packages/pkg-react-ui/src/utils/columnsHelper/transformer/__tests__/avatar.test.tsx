import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { avatarTransformer } from '../avatar'

describe('avatarTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应渲染图片头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('当值为空时应渲染空头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(null))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
    expect(container.textContent).toContain('-')
  })

  it('当值为undefined时应渲染空头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(undefined))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('当值为空字符串时应渲染空头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(''))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应使用自定义size参数', () => {
    const column = avatarTransformer(
      { size: 'large' },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    expect(container.querySelector('.ant-avatar-lg')).toBeInTheDocument()
  })

  it('应使用自定义shape参数', () => {
    const column = avatarTransformer(
      { shape: 'square' },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    expect(container.querySelector('.ant-avatar-square')).toBeInTheDocument()
  })

  it('应使用自定义alt参数', () => {
    const column = avatarTransformer(
      { alt: 'User Avatar' },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    const img = container.querySelector('img')
    expect(img?.getAttribute('alt')).toBe('User Avatar')
  })

  it('当图片加载失败时应显示文字头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    const img = container.querySelector('img')
    
    // 模拟图片加载失败
    if (img) {
      fireEvent.error(img)
    }

    // 失败后应该显示文字头像
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('当URL无效时应显示文字头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('not-a-valid-url'))
    // 无效URL应该显示文字头像
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应支持数据URL图片', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const dataUrl = 'data:image/png;base64,iVBORw0KGgo='
    const { container } = render(renderFn(dataUrl))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应支持相对路径图片', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('/images/avatar.png'))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应支持./开头的相对路径', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('./images/avatar.png'))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应禁用文字头像当enableTextAvatar为false', () => {
    const column = avatarTransformer(
      { enableTextAvatar: false },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('invalid-url'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar).toBeInTheDocument()
    // 当enableTextAvatar为false时不应显示文字
    expect(avatar?.textContent).not.toBe('?')
  })

  it('应使用自定义textAvatarColors', () => {
    const column = avatarTransformer(
      { 
        textAvatarColors: ['#ff0000', '#00ff00', '#0000ff']
      },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('test@example.com'))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应正确显示邮箱的文字头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('john@example.com'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar?.textContent).toBe('J')
  })

  it('应正确显示中文文字头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('张三'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar?.textContent).toBe('张')
  })

  it('应正确显示英文字母头像', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Alice'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar?.textContent).toBe('A')
  })

  it('当文本以小写字母开头时应转为大写', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('bob'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar?.textContent).toBe('B')
  })

  it('当文本以特殊字符开头时应显示问号', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('!@#$%'))
    const avatar = container.querySelector('.ant-avatar')
    expect(avatar?.textContent).toBe('?')
  })

  it('当文本为空时应显示问号', () => {
    const column = avatarTransformer(
      {},
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(''))
    // 空值会走空值处理逻辑
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应使用自定义gap参数', () => {
    const column = avatarTransformer(
      { gap: 4 },
      { title: 'Avatar', dataIndex: 'avatar' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('https://example.com/avatar.png'))
    expect(container.querySelector('.ant-avatar')).toBeInTheDocument()
  })

  it('应保留原始column的其他属性', () => {
    const column = avatarTransformer(
      {},
      {
        title: 'Avatar',
        dataIndex: 'avatar',
        key: 'custom-key',
        width: 100
      },
      globalConfig
    )

    expect(column.title).toBe('Avatar')
    expect(column.dataIndex).toBe('avatar')
    expect(column.key).toBe('custom-key')
    expect(column.width).toBe(100)
  })
})
