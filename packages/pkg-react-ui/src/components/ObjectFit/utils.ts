import type { ObjectFitValue } from './ObjectFit'

/**
 * 计算缩放比例
 */
export function calculateScale(
  objectFit: ObjectFitValue,
  containerSize: { width: number; height: number },
  childSize: { width: number; height: number }
): { scaleX: number; scaleY: number } {
  if (childSize.width === 0 || childSize.height === 0) {
    return { scaleX: 1, scaleY: 1 }
  }

  const scaleX = containerSize.width / childSize.width
  const scaleY = containerSize.height / childSize.height

  switch (objectFit) {
    case 'fill':
      return { scaleX, scaleY }
    case 'contain': {
      const s = Math.min(scaleX, scaleY)
      return { scaleX: s, scaleY: s }
    }
    case 'cover': {
      const s = Math.max(scaleX, scaleY)
      return { scaleX: s, scaleY: s }
    }
    case 'none':
      return { scaleX: 1, scaleY: 1 }
    case 'scale-down': {
      const containScale = Math.min(scaleX, scaleY)
      const s = containScale > 1 ? 1 : containScale
      return { scaleX: s, scaleY: s }
    }
    default:
      return { scaleX: 1, scaleY: 1 }
  }
}
