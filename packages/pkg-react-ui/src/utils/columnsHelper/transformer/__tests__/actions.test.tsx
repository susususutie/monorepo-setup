import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import actionsTransformer from '../actions'

describe('actionsTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应渲染操作按钮数组', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [
          <button key="1">Edit</button>,
          <button key="2">Delete</button>
        ]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    expect(container.textContent).toContain('Edit')
    expect(container.textContent).toContain('Delete')
  })

  it('当render返回null时应显示emptyText', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => null
      },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('value', {}, 0)).toBe('-')
  })

  it('当render返回undefined时应显示emptyText', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => undefined
      },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('value', {}, 0)).toBe('-')
  })

  it('当数组为空时应显示emptyText', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => []
      },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('value', {}, 0)).toBe('-')
  })

  it('当数组中只有无效元素时应显示emptyText', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [null, undefined, 'string', 123]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('value', {}, 0)).toBe('-')
  })

  it('应过滤掉无效元素只保留有效React元素', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [
          <button key="1">Valid</button>,
          null,
          undefined,
          'string',
          <span key="2">Also Valid</span>
        ]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    expect(container.textContent).toContain('Valid')
    expect(container.textContent).toContain('Also Valid')
  })

  it('应使用自定义size参数', () => {
    const column = actionsTransformer(
      { size: 'large' },
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [<button key="1">Action</button>]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    // Space组件应该被渲染
    expect(container.querySelector('.ant-space')).toBeInTheDocument()
  })

  it('应使用自定义split参数', () => {
    const column = actionsTransformer(
      { split: '|' },
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [
          <button key="1">Action1</button>,
          <button key="2">Action2</button>
        ]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    expect(container.textContent).toContain('Action1')
    expect(container.textContent).toContain('Action2')
  })

  it('当只有一个操作时不应报错', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => [<button key="1">Single</button>]
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    expect(container.textContent).toContain('Single')
  })

  it('当render返回单个React元素时应直接返回', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => <button>Single Action</button>
      },
      globalConfig
    )
    const renderFn = column.render as Function

    const { container } = render(renderFn('value', {}, 0))
    expect(container.textContent).toContain('Single Action')
  })

  it('当render返回null时应显示全局emptyText', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        render: () => null
      },
      globalConfig
    )
    const renderFn = column.render as Function

    expect(renderFn('value', {}, 0)).toBe('-')
  })

  it('应保留原始column的其他属性', () => {
    const column = actionsTransformer(
      {},
      {
        title: 'Actions',
        dataIndex: 'actions',
        key: 'custom-key',
        width: 200,
        render: () => [<button key="1">Action</button>]
      },
      globalConfig
    )

    expect(column.title).toBe('Actions')
    expect(column.dataIndex).toBe('actions')
    expect(column.key).toBe('custom-key')
    expect(column.width).toBe(200)
  })
})
