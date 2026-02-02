import { type ColumnTransformer } from '../types'
import { Avatar } from 'antd'
import type { AvatarProps } from 'antd'
import type { CSSProperties } from 'react'
import { useState, useCallback } from 'react'

export type AvatarParams = Pick<AvatarProps, 'size' | 'shape' | 'gap' | 'alt'> & {
  /**
   * 图片加载失败时的回退头像
   */
  fallbackSrc?: string
  /**
   * 是否显示文字头像（当src无效时）
   * @default true
   */
  enableTextAvatar?: boolean
  /**
   * 文字头像的背景色列表
   */
  textAvatarColors?: string[]
}

/**
 * 验证URL是否为有效的图片地址
 */
const isValidImageUrl = (url: string): boolean => {
  if (!url || typeof url !== 'string') return false

  // 检查是否为数据URL
  if (url.startsWith('data:image/')) return true

  // 检查是否为http/https URL
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    // 如果不是完整URL，检查是否为相对路径
    return url.startsWith('/') || url.startsWith('./')
  }
}

/**
 * 根据字符串生成哈希值
 */
const hashCode = (str: string): number => {
  let hash = 0
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i)
    hash = ((hash << 5) - hash) + char
    hash = hash & hash // 转换为32位整数
  }
  return Math.abs(hash)
}

/**
 * 根据文本生成颜色
 */
const getColorFromText = (text: string, colors: string[]): string => {
  const hash = hashCode(text)
  return colors[hash % colors.length]
}

/**
 * 提取文本首字母作为头像
 */
const getTextAvatar = (text: string): string => {
  if (!text) return '?'

  // 如果是邮箱，取@前的部分
  if (text.includes('@')) {
    text = text.split('@')[0]
  }

  // 提取首字母
  const firstChar = text.trim().charAt(0).toUpperCase()

  // 如果是中文，返回中文
  if (/[\u4e00-\u9fa5]/.test(firstChar)) {
    return firstChar
  }

  // 如果是字母，返回大写字母
  if (/[a-zA-Z]/.test(firstChar)) {
    return firstChar.toUpperCase()
  }

  return '?'
}

/**
 * Avatar 头像转换器
 * 支持图片头像和文字头像，具备错误处理和回退机制
 *
 * @example
 * ```tsx
 * {
 *   title: '头像',
 *   dataIndex: 'avatar',
 *   valueType: 'avatar',
 *   valueParams: {
 *     size: 'large',
 *     shape: 'square',
 *     fallbackSrc: '/default-avatar.png',
 *     enableTextAvatar: true
 *   }
 * }
 * ```
 */
export const avatarTransformer: ColumnTransformer<AvatarParams> = (params = {}, column, globalConfig) => {
  const {
    size = 'default',
    shape = 'circle',
    gap,
    alt,
    enableTextAvatar = true,
    textAvatarColors = ['#f56a00', '#7265e6', '#ffbf00', '#00a2ae', '#ff4d4f', '#73d13d', '#40a9ff', '#9254de']
  } = params

  const { emptyText: emptyPlaceholder } = globalConfig

  const AvatarComponent = ({ value }: { value: string }) => {
    const [imageError, setImageError] = useState(false)

    // 处理图片加载错误
    const handleError = useCallback(() => {
      setImageError(true)
      return true
    }, [])

    // 生成默认alt文本
    const getAltText = (src: string): string => {
      if (alt) return alt

      // 尝试从URL中提取文件名
      try {
        const url = new URL(src)
        const pathname = url.pathname
        const filename = pathname.split('/').pop()
        if (filename) {
          return filename.split('.')[0] || 'Avatar'
        }
      } catch {
        // 如果是相对路径，返回默认值
      }

      return 'Avatar'
    }

    // 获取要显示的图片源
    const getAvatarSrc = (): string | undefined => {
      if (imageError || !isValidImageUrl(value)) {
        return undefined
      }
      return value
    }

    // 获取文字头像样式
    const getTextAvatarStyle = (): CSSProperties | undefined => {
      if (!enableTextAvatar) return undefined

      const backgroundColor = getColorFromText(value || '', textAvatarColors)

      return {
        backgroundColor,
        fontSize: typeof size === 'number' ? size * 0.4 : undefined
      }
    }

    const avatarSrc = getAvatarSrc()
    const altText = getAltText(value)

    return (
      <Avatar
        size={size}
        shape={shape}
        gap={gap}
        alt={altText}
        src={avatarSrc}
        style={!avatarSrc ? getTextAvatarStyle() : undefined}
        onError={handleError}
      >
        {!avatarSrc && enableTextAvatar ? getTextAvatar(value) : null}
      </Avatar>
    )
  }

  return {
    ...column,
    render: (value: string) => {
      // 处理空值 - 使用统一的空值配置
      if (!value) {
        return (
          <Avatar
            size={size}
            shape={shape}
            gap={gap}
            alt={alt ?? 'Empty Avatar'}
            style={{ backgroundColor: '#d9d9d9', fontSize: typeof size === 'number' ? size * 0.4 : 14 }}
          >
            {emptyPlaceholder}
          </Avatar>
        )
      }

      return <AvatarComponent value={value} />
    },
  }
}
