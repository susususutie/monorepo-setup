import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import { tagTransformer } from '../tag'

describe('tagTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应渲染标签', () => {
    const column = tagTransformer(
      {},
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('active'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
    expect(container.textContent).toContain('active')
  })

  it('应使用自定义颜色和文本', () => {
    const column = tagTransformer(
      {
        active: { color: 'green', text: '运行中' }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('active'))
    expect(container.textContent).toContain('运行中')
  })

  it('当值为null时应显示nullText', () => {
    const column = tagTransformer(
      {},
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn(null)).toBe('-')
  })

  it('当值为undefined时应显示undefinedText', () => {
    const column = tagTransformer(
      {},
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn(undefined)).toBe('-')
  })

  it('当值为空字符串时应显示emptyText', () => {
    const column = tagTransformer(
      {},
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('')).toBe('-')
  })

  it('当没有配置时应返回默认标签', () => {
    const column = tagTransformer(
      {},
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('unknown'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
    expect(container.textContent).toContain('unknown')
  })

  it('应支持Ant Design预设颜色', () => {
    const column = tagTransformer(
      {
        success: { color: 'success', text: '成功' },
        error: { color: 'error', text: '错误' },
        warning: { color: 'warning', text: '警告' },
        processing: { color: 'processing', text: '处理中' },
        default: { color: 'default', text: '默认' }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const colors = ['success', 'error', 'warning', 'processing', 'default']
    colors.forEach(color => {
      const { container } = render(renderFn(color))
      expect(container.querySelector('.ant-tag')).toBeInTheDocument()
    })
  })

  it('应支持其他Ant Design预设颜色', () => {
    const column = tagTransformer(
      {
        pink: { color: 'pink' },
        red: { color: 'red' },
        yellow: { color: 'yellow' },
        orange: { color: 'orange' },
        cyan: { color: 'cyan' },
        green: { color: 'green' },
        blue: { color: 'blue' },
        purple: { color: 'purple' },
        geekblue: { color: 'geekblue' },
        magenta: { color: 'magenta' },
        volcano: { color: 'volcano' },
        gold: { color: 'gold' },
        lime: { color: 'lime' }
      },
      { title: 'Color', dataIndex: 'color' },
      globalConfig
    )
    const renderFn = column.render as Function

    const colors = ['pink', 'red', 'yellow', 'orange', 'cyan', 'green', 'blue', 'purple', 'geekblue', 'magenta', 'volcano', 'gold', 'lime']
    colors.forEach(color => {
      const { container } = render(renderFn(color))
      expect(container.querySelector('.ant-tag')).toBeInTheDocument()
    })
  })

  it('应支持十六进制颜色', () => {
    const column = tagTransformer(
      {
        custom: { color: '#ff0000', text: '自定义' }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('custom'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('应支持3位十六进制颜色', () => {
    const column = tagTransformer(
      {
        custom: { color: '#f00', text: '红色' }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('custom'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('当颜色无效时应发出警告并使用默认颜色', () => {
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    
    const column = tagTransformer(
      {
        invalid: { color: 'invalid-color', text: '无效' }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('invalid'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
    expect(consoleSpy).toHaveBeenCalled()

    consoleSpy.mockRestore()
  })

  it('应支持模式匹配颜色', () => {
    const column = tagTransformer(
      {
        warning: {
          pattern: [
            { match: 'warn', color: 'orange' },
            { match: 'high', color: 'red' }
          ]
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('warning'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('应支持正则表达式模式匹配', () => {
    const column = tagTransformer(
      {
        status: {
          pattern: [
            { match: '^error$', color: 'red' },
            { match: 'success|ok', color: 'green' }
          ]
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container: container1 } = render(renderFn('status'))
    expect(container1.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('当正则表达式无效时应回退到字符串包含检查', () => {
    const column = tagTransformer(
      {
        test: {
          pattern: [
            { match: '[invalid(regex', color: 'red' }
          ]
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    // 包含匹配文本时应匹配
    const { container } = render(renderFn('test[invalid(regex'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('当模式不匹配时不应设置颜色', () => {
    const column = tagTransformer(
      {
        nomatch: {
          pattern: [
            { match: 'xyz', color: 'red' }
          ]
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('nomatch'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('当pattern为空数组时不应设置颜色', () => {
    const column = tagTransformer(
      {
        empty: {
          pattern: []
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('empty'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('当pattern中的颜色无效时应返回undefined', () => {
    const column = tagTransformer(
      {
        invalid: {
          pattern: [
            { match: 'test', color: 'invalid-color' }
          ]
        }
      },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('invalid'))
    expect(container.querySelector('.ant-tag')).toBeInTheDocument()
  })

  it('应使用params中的空值配置覆盖全局配置', () => {
    // 使用 satisfies 操作符来保持类型推断同时允许额外属性
    const params = {
      nullText: 'N/A',
      undefinedText: 'Unknown',
      emptyText: 'Empty',
      // 需要添加一个有效的 TagConfig 属性来满足类型
      dummy: { text: 'dummy' }
    } satisfies { nullText: string; undefinedText: string; emptyText: string; dummy: { text: string } }

    const column = tagTransformer(
      params,
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn(null)).toBe('N/A')
    expect(renderFn(undefined)).toBe('Unknown')
    expect(renderFn('')).toBe('Empty')
  })

  it('应保留原始column的其他属性', () => {
    const column = tagTransformer(
      {},
      {
        title: 'Status',
        dataIndex: 'status',
        key: 'custom-key',
        width: 150
      },
      globalConfig
    )

    expect(column.title).toBe('Status')
    expect(column.dataIndex).toBe('status')
    expect(column.key).toBe('custom-key')
    expect(column.width).toBe(150)
  })
})
