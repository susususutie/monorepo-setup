import { describe, it, expect } from 'vitest'
import { moneyTransformer } from '../money'

describe('moneyTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应格式化货币值', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(1234.56)).toBe('¥1,234.56')
  })

  it('应处理null值', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(null)).toBe('-')
  })

  it('应处理undefined值', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(undefined)).toBe('-')
  })

  it('应处理空字符串', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render('')).toBe('-')
  })

  it('应使用自定义前缀', () => {
    const column = moneyTransformer({ prefix: '$' }, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(100)).toBe('$100.00')
  })

  it('应使用自定义后缀', () => {
    const column = moneyTransformer({ suffix: ' USD' }, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(100)).toBe('¥100.00 USD')
  })

  it('应使用自定义精度', () => {
    const column = moneyTransformer({ precision: 0 }, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(100.99)).toBe('¥101')
  })

  it('应处理字符串数字', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render('1234.56')).toBe('¥1,234.56')
  })

  it('应处理非数字字符串', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render('not a number')).toBe('not a number')
  })

  it('params中的空值配置应覆盖全局配置', () => {
    const column = moneyTransformer(
      { nullText: 'N/A' },
      { title: 'Amount', dataIndex: 'amount' },
      globalConfig
    )
    const render = column.render as Function

    expect(render(null)).toBe('N/A')
  })

  it('应处理负数', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    // toLocaleString 对负数的格式化结果是 ¥-1,234.56
    expect(render(-1234.56)).toBe('¥-1,234.56')
  })

  it('应处理零', () => {
    const column = moneyTransformer({}, { title: 'Amount', dataIndex: 'amount' }, globalConfig)
    const render = column.render as Function

    expect(render(0)).toBe('¥0.00')
  })
})
