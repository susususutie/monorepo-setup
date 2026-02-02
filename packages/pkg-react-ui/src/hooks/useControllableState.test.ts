import { describe, it, expect, vi } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useControllableState from './useControllableState'

describe('useControllableState', () => {
  describe('非受控模式', () => {
    it('应使用默认值初始化状态', () => {
      const { result } = renderHook(() => useControllableState(undefined, undefined, 'default'))
      const [value] = result.current
      expect(value).toBe('default')
    })

    it('应使用undefined初始化当未提供默认值', () => {
      const { result } = renderHook(() => useControllableState<string>(undefined))
      const [value] = result.current
      expect(value).toBeUndefined()
    })

    it('应能更新内部状态', () => {
      const { result } = renderHook(() => useControllableState(undefined, undefined, 'initial'))
      const [, setValue] = result.current

      act(() => {
        setValue('updated')
      })

      expect(result.current[0]).toBe('updated')
    })

    it('应支持函数式更新', () => {
      const { result } = renderHook(() => useControllableState<number>(undefined, undefined, 0))
      const [, setValue] = result.current

      act(() => {
        setValue(prev => prev + 1)
      })

      expect(result.current[0]).toBe(1)
    })

    it('调用onChange回调当值变化', () => {
      const onChange = vi.fn()
      const { result } = renderHook(() => useControllableState<string>(undefined, onChange, 'initial'))
      const [, setValue] = result.current

      act(() => {
        setValue('updated')
      })

      expect(onChange).toHaveBeenCalledWith('updated')
    })
  })

  describe('受控模式', () => {
    it('应使用受控值', () => {
      const { result } = renderHook(() => useControllableState('controlled', undefined, 'default'))
      const [value] = result.current
      expect(value).toBe('controlled')
    })

    it('不应直接更新内部状态', () => {
      const onChange = vi.fn()
      const { result, rerender } = renderHook(
        ({ value }) => useControllableState(value, onChange, 'default'),
        { initialProps: { value: 'controlled' } }
      )

      const [, setValue] = result.current
      act(() => {
        setValue('updated')
      })

      // 值仍应为受控值，因为没有重新渲染
      expect(result.current[0]).toBe('controlled')
      expect(onChange).toHaveBeenCalledWith('updated')
    })

    it('应响应外部值变化', () => {
      const { result, rerender } = renderHook(
        ({ value }) => useControllableState(value, undefined, 'default'),
        { initialProps: { value: 'initial' } }
      )

      expect(result.current[0]).toBe('initial')

      rerender({ value: 'updated' })
      expect(result.current[0]).toBe('updated')
    })

    it('调用onChange但不更新内部状态', () => {
      const onChange = vi.fn()
      const { result } = renderHook(() => useControllableState<string>('controlled', onChange, 'default'))
      const [, setValue] = result.current

      act(() => {
        setValue('newValue')
      })

      expect(onChange).toHaveBeenCalledWith('newValue')
      // 内部状态不应改变，因为是受控模式
      expect(result.current[0]).toBe('controlled')
    })
  })

  describe('边界条件', () => {
    it('应处理null作为受控值', () => {
      const { result } = renderHook(() => useControllableState(null, undefined, 'default'))
      const [value] = result.current
      // null 被视为受控值
      expect(value).toBeNull()
    })

    it('应处理空字符串作为受控值', () => {
      const { result } = renderHook(() => useControllableState('', undefined, 'default'))
      const [value] = result.current
      expect(value).toBe('')
    })

    it('应处理数字0作为受控值', () => {
      const { result } = renderHook(() => useControllableState(0, undefined, 100))
      const [value] = result.current
      expect(value).toBe(0)
    })

    it('应处理false作为受控值', () => {
      const { result } = renderHook(() => useControllableState(false, undefined, true))
      const [value] = result.current
      expect(value).toBe(false)
    })

    it('应处理复杂对象类型', () => {
      const defaultValue = { name: 'default', count: 0 }
      const newValue = { name: 'updated', count: 1 }
      const { result } = renderHook(() => useControllableState(undefined, undefined, defaultValue))
      const [, setValue] = result.current

      act(() => {
        setValue(newValue)
      })

      expect(result.current[0]).toEqual(newValue)
    })
  })

  describe('类型安全', () => {
    it('应支持联合类型', () => {
      type Status = 'idle' | 'loading' | 'success' | 'error'
      const { result } = renderHook(() => useControllableState<Status>(undefined, undefined, 'idle'))
      const [, setValue] = result.current

      act(() => {
        setValue('loading')
      })

      expect(result.current[0]).toBe('loading')
    })

    it('应支持数组类型', () => {
      const { result } = renderHook(() => useControllableState<number[]>(undefined, undefined, [1, 2, 3]))
      const [, setValue] = result.current

      act(() => {
        setValue(prev => [...prev, 4])
      })

      expect(result.current[0]).toEqual([1, 2, 3, 4])
    })
  })
})
