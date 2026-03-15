/* eslint-disable import/no-extraneous-dependencies */
import '@testing-library/jest-dom'
import { vi } from 'vitest'

// Mock ResizeObserver - 使用类方式以便 antd 6.x 可以正确实例化
class MockResizeObserver {
  observe = vi.fn()
  unobserve = vi.fn()
  disconnect = vi.fn()
}
globalThis.ResizeObserver = MockResizeObserver

// Mock window.matchMedia
Object.defineProperty(window, 'matchMedia', {
  writable: true,
  value: vi.fn().mockImplementation((query: string) => ({
    matches: false,
    media: query,
    onchange: null,
    addListener: vi.fn(),
    removeListener: vi.fn(),
    addEventListener: vi.fn(),
    removeEventListener: vi.fn(),
    dispatchEvent: vi.fn(),
  })),
})

// Mock requestAnimationFrame and cancelAnimationFrame
globalThis.requestAnimationFrame = vi.fn((callback: FrameRequestCallback): number => {
  return window.setTimeout(() => { callback(performance.now()); }, 16)
})

globalThis.cancelAnimationFrame = vi.fn((id: number) => {
  window.clearTimeout(id)
})

// Mock performance.now()
Object.defineProperty(globalThis, 'performance', {
  writable: true,
  value: {
    now: vi.fn(() => Date.now()),
  },
})

// Mock console methods to reduce noise in tests
const originalConsoleWarn = console.warn
const originalConsoleError = console.error

console.warn = (...args: unknown[]) => {
  // Filter out specific warnings if needed
  originalConsoleWarn.apply(console, args as [string, ...unknown[]])
}

console.error = (...args: unknown[]) => {
  // Filter out specific errors if needed
  originalConsoleError.apply(console, args as [string, ...unknown[]])
}
