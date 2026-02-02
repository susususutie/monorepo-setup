import { describe, it, expect } from 'vitest'
import { booleanTransformer } from '../boolean'

describe('booleanTransformer', () => {
  it('应将true渲染为默认文本', () => {
    const column = booleanTransformer({}, { title: 'Active', dataIndex: 'active' }, {} as any)
    const render = column.render as Function

    expect(render(true)).toBe('是')
  })

  it('应将false渲染为默认文本', () => {
    const column = booleanTransformer({}, { title: 'Active', dataIndex: 'active' }, {} as any)
    const render = column.render as Function

    expect(render(false)).toBe('否')
  })

  it('应使用自定义trueText', () => {
    const column = booleanTransformer(
      { trueText: 'Yes' },
      { title: 'Active', dataIndex: 'active' },
      {} as any
    )
    const render = column.render as Function

    expect(render(true)).toBe('Yes')
  })

  it('应使用自定义falseText', () => {
    const column = booleanTransformer(
      { falseText: 'No' },
      { title: 'Active', dataIndex: 'active' },
      {} as any
    )
    const render = column.render as Function

    expect(render(false)).toBe('No')
  })

  it('应将真值渲染为trueText', () => {
    const column = booleanTransformer({}, { title: 'Active', dataIndex: 'active' }, {} as any)
    const render = column.render as Function

    expect(render(1)).toBe('是')
    expect(render('true')).toBe('是')
    expect(render({})).toBe('是')
  })

  it('应将假值渲染为falseText', () => {
    const column = booleanTransformer({}, { title: 'Active', dataIndex: 'active' }, {} as any)
    const render = column.render as Function

    expect(render(0)).toBe('否')
    expect(render('')).toBe('否')
    expect(render(null)).toBe('否')
    expect(render(undefined)).toBe('否')
  })
})
