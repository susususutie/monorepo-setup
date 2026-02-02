import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act, waitFor } from '@testing-library/react'
import useIntAnimatedNumber from './useIntAnimatedNumber'

describe('useIntAnimatedNumber', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('应抛出错误当targetValue不是安全整数', () => {
    expect(() => {
      renderHook(() => useIntAnimatedNumber(1.5))
    }).toThrow('targetValue must be a safe integer')
  })

  it('应抛出错误当targetValue超出安全整数范围', () => {
    expect(() => {
      renderHook(() => useIntAnimatedNumber(Number.MAX_SAFE_INTEGER + 1))
    }).toThrow('targetValue must be a safe integer')
  })

  it('应使用targetValue初始化', () => {
    const { result } = renderHook(() => useIntAnimatedNumber(100))
    expect(result.current).toBe(100)
  })

  it('应支持负整数', () => {
    const { result } = renderHook(() => useIntAnimatedNumber(-100))
    expect(result.current).toBe(-100)
  })

  it('应支持零', () => {
    const { result } = renderHook(() => useIntAnimatedNumber(0))
    expect(result.current).toBe(0)
  })

  it('应在targetValue变化时触发动画', async () => {
    const onUpdate = vi.fn()
    const onComplete = vi.fn()

    const { result, rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, {
        duration: 100,
        onUpdate,
        onComplete,
      }),
      { initialProps: { value: 0 } }
    )

    expect(result.current).toBe(0)

    rerender({ value: 100 })

    // 等待动画完成
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled()
    }, { timeout: 2000 })

    expect(onUpdate).toHaveBeenCalled()
  })

  it('应调用onUpdate回调', async () => {
    const onUpdate = vi.fn()

    const { rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, {
        duration: 100,
        onUpdate,
      }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 10 })

    await waitFor(() => {
      expect(onUpdate).toHaveBeenCalled()
    }, { timeout: 2000 })

    // 验证onUpdate被调用时传递的是整数
    const calls = onUpdate.mock.calls
    calls.forEach((call) => {
      expect(Number.isInteger(call[0])).toBe(true)
    })
  })

  it('应调用onComplete回调当动画完成', async () => {
    const onComplete = vi.fn()

    const { rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, {
        duration: 50,
        onComplete,
      }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 10 })

    await waitFor(() => {
      expect(onComplete).toHaveBeenCalledTimes(1)
    }, { timeout: 2000 })
  })

  it('应使用自定义duration', async () => {
    const onComplete = vi.fn()

    const { rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, {
        duration: 200,
        onComplete,
      }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 100 })

    // 立即检查不应完成
    expect(onComplete).not.toHaveBeenCalled()

    // 等待动画完成
    await waitFor(() => {
      expect(onComplete).toHaveBeenCalled()
    }, { timeout: 2000 })
  })

  it('应处理动画方向（增加）', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, { duration: 100 }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 100 })

    // 等待动画完成
    await waitFor(() => {
      expect(result.current).toBe(100)
    }, { timeout: 2000 })
  })

  it('应处理动画方向（减少）', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, { duration: 100 }),
      { initialProps: { value: 100 } }
    )

    rerender({ value: 0 })

    // 等待动画完成
    await waitFor(() => {
      expect(result.current).toBe(0)
    }, { timeout: 2000 })
  })

  it('当值相同时不应触发动画', () => {
    const onUpdate = vi.fn()
    const onComplete = vi.fn()

    const { rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, {
        duration: 100,
        onUpdate,
        onComplete,
      }),
      { initialProps: { value: 50 } }
    )

    rerender({ value: 50 })

    // 不应调用回调
    expect(onUpdate).not.toHaveBeenCalled()
    expect(onComplete).not.toHaveBeenCalled()
  })

  it('应在组件卸载时取消动画', () => {
    const { rerender, unmount } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, { duration: 1000 }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 1000 })

    unmount()

    // 不应抛出错误
    expect(() => {
      act(() => {
        vi.advanceTimersByTime(100)
      })
    }).not.toThrow()
  })

  it('应处理大数值变化', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, { duration: 100 }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 1000000 })

    // 等待动画完成
    await waitFor(() => {
      expect(result.current).toBe(1000000)
    }, { timeout: 2000 })
  })

  it('应确保最终值精确等于目标值', async () => {
    const { result, rerender } = renderHook(
      ({ value }) => useIntAnimatedNumber(value, { duration: 50 }),
      { initialProps: { value: 0 } }
    )

    rerender({ value: 7 })

    // 等待动画完成
    await waitFor(() => {
      expect(result.current).toBe(7)
    }, { timeout: 2000 })
  })
})
