import { describe, it, expect } from 'vitest'
import { numberTransformer } from '../number'

describe('numberTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应格式化数字', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(1234.56)).toBe('1,234.56')
  })

  it('应处理null值', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(null)).toBe('-')
  })

  it('应处理undefined值', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(undefined)).toBe('-')
  })

  it('应处理空字符串', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('')).toBe('-')
  })

  it('应使用自定义精度', () => {
    const column = numberTransformer(
      { precision: 4 },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(1234.5678)).toBe('1,234.5678')
  })

  it('应禁用千分位分隔符', () => {
    const column = numberTransformer(
      { thousandsSeparator: false },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(1234.56)).toBe('1234.56')
  })

  it('应处理字符串数字', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('1234.56')).toBe('1,234.56')
  })

  it('应处理非数字字符串', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('not a number')).toBe('not a number')
  })

  it('应处理负数', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(-1234.56)).toBe('-1,234.56')
  })

  it('应处理零', () => {
    const column = numberTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(0)).toBe('0.00')
  })
})
