import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useElementWidth from './useElementWidth'

describe('useElementWidth', () => {
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('应返回ref和width', () => {
    const { result } = renderHook(() => useElementWidth())
    expect(result.current.ref).toBeDefined()
    expect(result.current.width).toBeUndefined()
  })

  it('当ref为null时不应抛出错误', () => {
    expect(() => {
      renderHook(() => useElementWidth())
    }).not.toThrow()
  })

  it('应在组件卸载时不抛出错误', () => {
    const { unmount } = renderHook(() => useElementWidth())

    expect(() => {
      unmount()
    }).not.toThrow()
  })
})
