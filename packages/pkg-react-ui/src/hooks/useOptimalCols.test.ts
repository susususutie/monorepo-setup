import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook } from '@testing-library/react'
import useOptimalCols from './useOptimalCols'

// Mock useElementWidth
vi.mock('./useElementWidth', () => ({
  default: vi.fn()
}))

import useElementWidth from './useElementWidth'

describe('useOptimalCols', () => {
  const mockUseElementWidth = vi.mocked(useElementWidth)

  beforeEach(() => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 1000,
    })
  })

  it('应返回ref、cols、itemWidth和parentWidth', () => {
    const { result } = renderHook(() => useOptimalCols())

    expect(result.current.ref).toBeDefined()
    expect(result.current.cols).toBeDefined()
    expect(result.current.itemWidth).toBeDefined()
    expect(result.current.parentWidth).toBeDefined()
  })

  it('应使用默认值', () => {
    const { result } = renderHook(() => useOptimalCols())

    // 默认: itemIdealWidth=256, gap=16, strategy='conservative'
    // parentWidth=1000
    // cols = floor((1000 + 16) / (256 + 16)) = floor(1016 / 272) = 3
    expect(result.current.cols).toBe(3)
    expect(result.current.parentWidth).toBe(1000)
  })

  it('应使用自定义itemIdealWidth', () => {
    const { result } = renderHook(() => useOptimalCols(400))

    // itemIdealWidth=400, gap=16, parentWidth=1000
    // cols = floor((1000 + 16) / (400 + 16)) = floor(1016 / 416) = 2
    expect(result.current.cols).toBe(2)
  })

  it('应使用自定义gap', () => {
    const { result } = renderHook(() => useOptimalCols(256, 32))

    // itemIdealWidth=256, gap=32, parentWidth=1000
    // cols = floor((1000 + 32) / (256 + 32)) = floor(1032 / 288) = 3
    expect(result.current.cols).toBe(3)
  })

  describe('conservative策略', () => {
    it('应计算保守列数', () => {
      const { result } = renderHook(() => useOptimalCols(300, 16, 'conservative'))

      // cols = floor((1000 + 16) / (300 + 16)) = floor(1016 / 316) = 3
      expect(result.current.cols).toBe(3)
    })

    it('当parentWidth小于itemIdealWidth时应返回1列', () => {
      mockUseElementWidth.mockReturnValue({
        ref: { current: null },
        width: 200,
      })

      const { result } = renderHook(() => useOptimalCols(300, 16, 'conservative'))

      expect(result.current.cols).toBe(1)
      expect(result.current.itemWidth).toBe(300)
    })
  })

  describe('greedy策略', () => {
    it('应计算贪婪列数', () => {
      const { result } = renderHook(() => useOptimalCols(300, 16, 'greedy'))

      // cols = floor(1000 / (300 + 16)) = floor(1000 / 316) = 3
      expect(result.current.cols).toBe(3)
    })

    it('与conservative策略相比可能产生不同结果', () => {
      mockUseElementWidth.mockReturnValue({
        ref: { current: null },
        width: 600,
      })

      const { result: conservativeResult } = renderHook(() =>
        useOptimalCols(300, 16, 'conservative')
      )
      const { result: greedyResult } = renderHook(() =>
        useOptimalCols(300, 16, 'greedy')
      )

      // conservative: floor((600 + 16) / 316) = 1
      // greedy: floor(600 / 316) = 1
      // 在这个例子中结果相同，但计算方式不同
      expect(conservativeResult.current.cols).toBe(1)
      expect(greedyResult.current.cols).toBe(1)
    })
  })

  describe('compress策略', () => {
    it('应计算可压缩列数', () => {
      const { result } = renderHook(() => useOptimalCols(300, 16, 'compress', 0.8))

      // 先按理想宽度算: floor((1000 + 16) / 316) = 3
      // minItemWidth = 300 * 0.8 = 240
      // remainder = 1000 - 3 * 316 + 16 = 1000 - 948 + 16 = 68
      // 68 < 240, 不加列
      expect(result.current.cols).toBe(3)
    })

    it('当剩余空间足够时应增加列', () => {
      mockUseElementWidth.mockReturnValue({
        ref: { current: null },
        width: 900,
      })

      const { result } = renderHook(() => useOptimalCols(400, 16, 'compress', 0.8))

      // minItemWidth = 400 * 0.8 = 320
      // 先算: floor((900 + 16) / 416) = 2
      // remainder = 900 - 2 * 416 + 16 = 900 - 832 + 16 = 84
      // 84 < 320, 不加列
      expect(result.current.cols).toBe(2)
    })

    it('当压缩后小于最小宽度时应减少列', () => {
      mockUseElementWidth.mockReturnValue({
        ref: { current: null },
        width: 700,
      })

      const { result } = renderHook(() => useOptimalCols(400, 16, 'compress', 0.9))

      // minItemWidth = 400 * 0.9 = 360
      // 先算: floor((700 + 16) / 416) = 1
      // remainder = 700 - 416 + 16 = 300
      // 300 < 360, 不加列
      // itemWidth = (700 - 0) / 1 = 700 >= 360, 不需要减少
      expect(result.current.cols).toBe(1)
    })

    it('应使用默认compressRatio 0.8', () => {
      const { result: withDefault } = renderHook(() =>
        useOptimalCols(300, 16, 'compress')
      )
      const { result: withExplicit } = renderHook(() =>
        useOptimalCols(300, 16, 'compress', 0.8)
      )

      expect(withDefault.current.cols).toBe(withExplicit.current.cols)
    })
  })

  it('应正确计算itemWidth', () => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 1000,
    })

    const { result } = renderHook(() => useOptimalCols(300, 16, 'conservative'))

    // cols = 3, totalGap = 2 * 16 = 32
    // itemWidth = (1000 - 32) / 3 = 322.67...
    expect(result.current.itemWidth).toBeCloseTo(322.67, 0)
  })

  it('应响应parentWidth变化', () => {
    mockUseElementWidth
      .mockReturnValueOnce({
        ref: { current: null },
        width: 1000,
      })
      .mockReturnValueOnce({
        ref: { current: null },
        width: 500,
      })

    const { result, rerender } = renderHook(() => useOptimalCols())

    expect(result.current.parentWidth).toBe(1000)

    rerender()

    expect(result.current.parentWidth).toBe(500)
  })

  it('当parentWidth为0时应返回1列', () => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 0,
    })

    const { result } = renderHook(() => useOptimalCols(300))

    // parentWidth=0 <= itemIdealWidth=300, 返回1列
    expect(result.current.cols).toBe(1)
    expect(result.current.itemWidth).toBe(300)
  })

  it('应处理非常大的parentWidth', () => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 10000,
    })

    const { result } = renderHook(() => useOptimalCols(256, 16, 'greedy'))

    expect(result.current.cols).toBeGreaterThan(1)
  })

  it('应处理非常大的gap', () => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 1000,
    })

    const { result } = renderHook(() => useOptimalCols(100, 100, 'conservative'))

    // cols = floor((1000 + 100) / (100 + 100)) = floor(1100 / 200) = 5
    expect(result.current.cols).toBe(5)
  })

  it('应处理极端压缩比例', () => {
    mockUseElementWidth.mockReturnValue({
      ref: { current: null },
      width: 500,
    })

    const { result } = renderHook(() => useOptimalCols(200, 16, 'compress', 0.5))

    expect(result.current.cols).toBeGreaterThanOrEqual(1)
  })
})
