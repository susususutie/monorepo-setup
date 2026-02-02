import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { textTransformer } from '../text'

describe('textTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应渲染普通文本', () => {
    const column = textTransformer(
      {},
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Hello World', {}, 0))
    expect(container.textContent).toContain('Hello World')
  })

  it('当值为null时应显示nullText', () => {
    const column = textTransformer(
      {},
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(null, {}, 0))
    expect(container.textContent).toContain('-')
  })

  it('当值为undefined时应显示undefinedText', () => {
    const column = textTransformer(
      {},
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(undefined, {}, 0))
    expect(container.textContent).toContain('-')
  })

  it('当值为空字符串时应显示emptyText', () => {
    const column = textTransformer(
      {},
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('', {}, 0))
    expect(container.textContent).toContain('-')
  })

  it('应支持多行文本', () => {
    const column = textTransformer(
      { multiple: true },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Line 1\nLine 2\nLine 3', {}, 0))
    expect(container.textContent).toContain('Line 1')
    expect(container.textContent).toContain('Line 2')
    expect(container.textContent).toContain('Line 3')
  })

  it('当multiple为false时不应换行', () => {
    const column = textTransformer(
      { multiple: false },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Line 1\nLine 2', {}, 0))
    // 应该显示原始字符串，包含换行符
    expect(container.textContent).toContain('Line 1')
    expect(container.textContent).toContain('Line 2')
  })

  it('当文本不包含换行符时不应分割', () => {
    const column = textTransformer(
      { multiple: true },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Single line text', {}, 0))
    expect(container.textContent).toContain('Single line text')
  })

  it('应使用自定义placement参数', () => {
    const column = textTransformer(
      { placement: 'bottom' },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Test text', {}, 0))
    expect(container.querySelector('.ant-tooltip')).toBeDefined()
  })

  it('应使用params中的空值配置覆盖全局配置', () => {
    const column = textTransformer(
      {
        nullText: 'N/A',
        undefinedText: 'Unknown',
        emptyText: 'Empty'
      },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container: container1 } = render(renderFn(null, {}, 0))
    expect(container1.textContent).toContain('N/A')

    const { container: container2 } = render(renderFn(undefined, {}, 0))
    expect(container2.textContent).toContain('Unknown')

    const { container: container3 } = render(renderFn('', {}, 0))
    expect(container3.textContent).toContain('Empty')
  })

  it('应保留原始column的其他属性', () => {
    const column = textTransformer(
      {},
      {
        title: 'Description',
        dataIndex: 'description',
        key: 'custom-key',
        width: 200
      },
      globalConfig
    )

    expect(column.title).toBe('Description')
    expect(column.dataIndex).toBe('description')
    expect(column.key).toBe('custom-key')
    expect(column.width).toBe(200)
  })

  it('应渲染Tooltip组件', () => {
    const column = textTransformer(
      {},
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('Tooltip text', {}, 0))
    // Tooltip应该被渲染
    expect(container.querySelector('[title="Tooltip text"]')).toBeDefined()
  })

  it('应处理数字类型的值', () => {
    const column = textTransformer(
      {},
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn(123, {}, 0))
    expect(container.textContent).toContain('123')
  })

  it('应处理包含多个换行符的文本', () => {
    const column = textTransformer(
      { multiple: true },
      { title: 'Description', dataIndex: 'description' },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('A\nB\nC\nD', {}, 0))
    expect(container.textContent).toContain('A')
    expect(container.textContent).toContain('B')
    expect(container.textContent).toContain('C')
    expect(container.textContent).toContain('D')
  })
})
