import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import ListDemo from './ListDemo'

describe('ListDemo', () => {
  it('应渲染ListDemo组件', () => {
    // Mock window.name
    Object.defineProperty(window, 'name', {
      value: undefined,
      writable: true,
      configurable: true
    })

    render(<ListDemo />)
    // 组件渲染 window?.name ?? 'ListDemo'.toUpperCase()
    // 在测试环境中 window.name 通常是 undefined，所以显示 LISTDEMO
    expect(screen.getByText('LISTDEMO')).toBeInTheDocument()
  })

  it('应渲染大写文本', () => {
    Object.defineProperty(window, 'name', {
      value: undefined,
      writable: true,
      configurable: true
    })

    const { container } = render(<ListDemo />)
    expect(container.textContent).toBe('LISTDEMO')
  })

  it('当window.name有值时应显示该值', () => {
    Object.defineProperty(window, 'name', {
      value: 'TestWindow',
      writable: true,
      configurable: true
    })

    const { container } = render(<ListDemo />)
    expect(container.textContent).toBe('TestWindow')
  })
})
