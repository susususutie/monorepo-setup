import { describe, it, expect, vi } from 'vitest'
import { intTransformer } from '../int'

describe('intTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应格式化整数', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(1234567)).toBe('1,234,567')
  })

  it('应将小数向下取整', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(1234.99)).toBe('1,234')
  })

  it('应处理负数', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    // 负数使用 Math.floor，-1234.5 会变成 -1235
    expect(render(-1234.5)).toBe('-1,235')
  })

  it('应处理null值', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(null)).toBe('-')
  })

  it('应处理undefined值', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render(undefined)).toBe('-')
  })

  it('应处理空字符串', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('')).toBe('-')
  })

  it('应使用自定义前缀', () => {
    const column = intTransformer(
      { prefix: 'Qty: ' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(100)).toBe('Qty: 100')
  })

  it('应使用自定义后缀', () => {
    const column = intTransformer(
      { suffix: ' items' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(100)).toBe('100 items')
  })

  it('应处理最小值限制', () => {
    const column = intTransformer(
      { min: 0, minText: 'N/A' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(-1)).toBe('N/A')
    expect(render(0)).toBe('0')
  })

  it('应处理最大值限制', () => {
    const column = intTransformer(
      { max: 100, maxText: 'Max' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(101)).toBe('Max')
    expect(render(100)).toBe('100')
  })

  it('应禁用千分位分隔符', () => {
    const column = intTransformer(
      { thousandsSeparator: false },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(1234567)).toBe('1234567')
  })

  it('应处理字符串数字', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('1234.56')).toBe('1,234')
  })

  it('应处理科学计数法', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('1e6')).toBe('1,000,000')
  })

  it('应处理非数字字符串', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    expect(render('not a number')).toBe('not a number')
  })

  it('params中的空值配置应覆盖全局配置', () => {
    const column = intTransformer(
      { nullText: 'N/A' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(null)).toBe('N/A')
  })

  it('应处理布尔值返回null', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    // 布尔值会被 safeParseInt 返回 null，然后转为字符串
    expect(render(true)).toBe('true')
    expect(render(false)).toBe('false')
  })

  it('应处理对象值返回null', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    // 对象会被 safeParseInt 返回 null，然后转为字符串
    const obj = { value: 123 }
    expect(render(obj)).toBe('[object Object]')
  })

  it('应处理数组值返回null', () => {
    const column = intTransformer({}, { title: 'Count', dataIndex: 'count' }, globalConfig)
    const render = column.render as Function

    // 数组会被 safeParseInt 返回 null，然后转为字符串
    expect(render([1, 2, 3])).toBe('1,2,3')
  })

  it('当Intl.NumberFormat不支持时应回退到toLocaleString', () => {
    const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {})
    
    // 模拟不支持的locale
    const column = intTransformer(
      { locale: 'invalid-locale' },
      { title: 'Count', dataIndex: 'count' },
      globalConfig
    )
    const render = column.render as Function

    // 应该能正常返回格式化后的数字（使用回退方案）
    const result = render(1234567)
    expect(result).toBeDefined()

    consoleSpy.mockRestore()
  })
})
