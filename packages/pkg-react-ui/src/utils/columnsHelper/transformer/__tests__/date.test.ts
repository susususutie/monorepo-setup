import { describe, it, expect } from 'vitest'
import { dateTransformer } from '../date'

describe('dateTransformer', () => {
  const globalConfig = {
    nullText: '-',
    undefinedText: '-',
    emptyText: '-'
  }

  it('应格式化日期为YYYY-MM-DD格式', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    expect(render('2024-03-15')).toBe('2024-03-15')
  })

  it('应格式化日期时间', () => {
    const column = dateTransformer(
      { format: 'YYYY-MM-DD HH:mm:ss' },
      { title: 'DateTime', dataIndex: 'datetime' },
      globalConfig
    )
    const render = column.render as Function

    const result = render('2024-03-15T10:30:45')
    expect(result).toBe('2024-03-15 10:30:45')
  })

  it('应处理Date对象', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    const date = new Date('2024-03-15')
    expect(render(date)).toBe('2024-03-15')
  })

  it('应处理时间戳', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    const timestamp = new Date('2024-03-15').getTime()
    expect(render(timestamp)).toBe('2024-03-15')
  })

  it('应处理null值', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    expect(render(null)).toBe('-')
  })

  it('应处理undefined值', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    expect(render(undefined)).toBe('-')
  })

  it('应处理空字符串', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    expect(render('')).toBe('-')
  })

  it('应处理无效日期', () => {
    const column = dateTransformer({}, { title: 'Date', dataIndex: 'date' }, globalConfig)
    const render = column.render as Function

    expect(render('invalid date')).toBe('invalid date')
  })

  it('应支持MM-DD格式', () => {
    const column = dateTransformer(
      { format: 'MM-DD' },
      { title: 'Date', dataIndex: 'date' },
      globalConfig
    )
    const render = column.render as Function

    expect(render('2024-03-15')).toBe('03-15')
  })

  it('应支持HH:mm:ss格式', () => {
    const column = dateTransformer(
      { format: 'HH:mm:ss' },
      { title: 'Time', dataIndex: 'time' },
      globalConfig
    )
    const render = column.render as Function

    expect(render('2024-03-15T10:30:45')).toBe('10:30:45')
  })

  it('当format无效时应使用默认格式', () => {
    const column = dateTransformer(
      { format: 'invalid-format' as any },
      { title: 'Date', dataIndex: 'date' },
      globalConfig
    )
    const render = column.render as Function

    const result = render('2024-03-15')
    // 应该返回使用 toLocaleDateString 格式化的日期
    expect(result).toBeDefined()
    expect(typeof result).toBe('string')
  })
})
