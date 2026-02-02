import { type BaseParams, type ColumnTransformer } from '../types'
import { Tag } from 'antd'

/**
 * 标签配置接口
 */
export interface TagConfig {
  /** 标签颜色，支持Ant Design预设颜色或十六进制颜色 */
  color?: string
  /** 自定义显示文本，默认为原始值 */
  text?: string
  /** 动态颜色模式 - 根据值匹配模式自动选择颜色 */
  pattern?: {
    /** 匹配模式（支持正则表达式字符串） */
    match: string
    /** 匹配时使用的颜色 */
    color: string
  }[]
}

export type TagParams = BaseParams & Record<string, TagConfig>

/** Ant Design 预设的有效颜色 */
const VALID_ANTD_COLORS = [
  'pink', 'red', 'yellow', 'orange', 'cyan', 'green', 'blue', 'purple',
  'geekblue', 'magenta', 'volcano', 'gold', 'lime', 'success', 'processing',
  'error', 'warning', 'default'
] as const

/**
 * 验证颜色是否为有效颜色
 */
const isValidColor = (color: string): boolean => {
  // 检查是否为Ant Design预设颜色
  if (VALID_ANTD_COLORS.includes(color as any)) {
    return true
  }
  // 检查是否为有效的十六进制颜色
  return /^#[0-9A-F]{6}$/i.test(color) || /^#[0-9A-F]{3}$/i.test(color)
}

/**
 * 根据模式匹配获取颜色
 */
const getColorByPattern = (value: string, patterns?: { match: string; color: string }[]): string | undefined => {
  if (!patterns || patterns.length === 0) return undefined

  for (const pattern of patterns) {
    try {
      const regex = new RegExp(pattern.match, 'i')
      if (regex.test(value)) {
        return isValidColor(pattern.color) ? pattern.color : undefined
      }
    } catch (e) {
      // 如果正则表达式无效，直接进行字符串包含检查
      if (value.toLowerCase().includes(pattern.match.toLowerCase())) {
        return isValidColor(pattern.color) ? pattern.color : undefined
      }
    }
  }
  return undefined
}

/**
 * Tag 标签转换器
 *
 * @example
 * ```tsx
 * {
 *   title: '状态',
 *   dataIndex: 'status',
 *   valueType: 'tag',
 *   valueParams: {
 *     active: { color: 'green', text: '运行中' },
 *     error: { color: 'red', text: '错误' },
 *     warning: {
 *       pattern: [
 *         { match: 'warn', color: 'orange' },
 *         { match: 'high', color: 'red' }
 *       ]
 *     }
 *   }
 * }
 * ```
 */
export const tagTransformer: ColumnTransformer<TagParams> = (params = {}, column, globalConfig) => {
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText


  return {
    ...column,
    render: (value: string) => {
      if (value === null) {
        return nullText
      }
      if (value === undefined) {
        return undefinedText
      }
      if (value === '') {
        return emptyText
      }

      const config = params[value]

      // 如果没有配置，返回默认标签
      if (!config) {
        return <Tag>{value}</Tag>
      }

      // 获取颜色（优先使用具体配置，其次使用模式匹配）
      let color: string | undefined = config.color
      if (!color && config.pattern) {
        color = getColorByPattern(value, config.pattern)
      } else if (color && !isValidColor(color)) {
        console.warn(`[tagTransformer] Invalid color '${color}' for value '${value}'. Using default.`)
        color = undefined
      }

      const { text = value } = config
      return <Tag color={color}>{text}</Tag>
    },
  }
}
