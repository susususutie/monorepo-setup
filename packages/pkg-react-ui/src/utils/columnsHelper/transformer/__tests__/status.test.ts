import { describe, it, expect } from 'vitest'
import { statusTransformer } from '../status'

describe('statusTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应将状态值映射为显示文本', () => {
    const column = statusTransformer(
      { active: '运行中', inactive: '已停止' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render('active')).toBe('运行中')
    expect(render('inactive')).toBe('已停止')
  })

  it('应返回原始值当没有匹配的配置', () => {
    const column = statusTransformer(
      { active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render('unknown')).toBe('unknown')
  })

  it('应处理null值', () => {
    const column = statusTransformer(
      { active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(null)).toBe('-')
  })

  it('应处理undefined值', () => {
    const column = statusTransformer(
      { active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(undefined)).toBe('-')
  })

  it('应处理空字符串', () => {
    const column = statusTransformer(
      { active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render('')).toBe('-')
  })

  it('应支持数字状态值', () => {
    const column = statusTransformer(
      { 0: '待处理', 1: '处理中', 2: '已完成' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(0)).toBe('待处理')
    expect(render(1)).toBe('处理中')
    expect(render(2)).toBe('已完成')
  })

  it('params中的空值配置应覆盖全局配置', () => {
    const column = statusTransformer(
      { nullText: 'N/A', active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(null)).toBe('N/A')
  })

  it('应支持nullText作为null的默认值', () => {
    const column = statusTransformer(
      { nullText: '无数据', active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(null)).toBe('无数据')
    expect(render(undefined)).toBe(globalConfig.undefinedText)
  })

  it('应支持undefinedText作为undefined的默认值', () => {
    const column = statusTransformer(
      { undefinedText: '--', active: '运行中' },
      { title: 'Status', dataIndex: 'status' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(undefined)).toBe('--')
    expect(render('')).toBe(globalConfig.emptyText)
  })
})
