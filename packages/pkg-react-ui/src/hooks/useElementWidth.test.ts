import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, act } from '@testing-library/react'
import useElementWidth from './useElementWidth'

describe('useElementWidth', () => {
  let mockResizeObserver: { observe: ReturnType<typeof vi.fn>; disconnect: ReturnType<typeof vi.fn>; }
  
  beforeEach(() => {
    vi.useFakeTimers({ shouldAdvanceTime: true })
    
    // Mock ResizeObserver
    mockResizeObserver = {
      observe: vi.fn(),
      disconnect: vi.fn()
    }
    vi.stubGlobal('ResizeObserver', vi.fn().mockImplementation(() => mockResizeObserver))
  })

  afterEach(() => {
    vi.useRealTimers()
    vi.unstubAllGlobals()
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

  it('应使用自定义防抖时间', () => {
    const { result } = renderHook(() => useElementWidth({ debounceMs: 300 }))
    expect(result.current.ref).toBeDefined()
  })
})
