import type { BaseParams, ColumnTransformer } from '../types'
import { Tag } from 'antd'
import type { TagProps } from 'antd'

/**
 * 标签配置接口
 */
export interface TagConfig {
  /** 标签颜色，支持Ant Design预设颜色或十六进制颜色 */
  color?: TagProps['color']
  /** 自定义显示文本，默认为原始值 */
  text?: string
  /** 动态颜色模式 - 根据值匹配模式自动选择颜色 */
  pattern?: {
    /** 匹配模式（支持正则表达式字符串） */
    match: string
    /** 匹配时使用的颜色 */
    color: NonNullable<TagProps['color']>
  }[]
}

export type TagParams = BaseParams & Record<string, TagConfig | undefined>

/**
 * 根据模式匹配获取颜色
 */
const getColorByPattern = (value: string, patterns?: TagConfig['pattern']): TagProps['color'] => {
  if (!patterns || patterns.length === 0) return undefined

  for (const pattern of patterns) {
    try {
      const regex = new RegExp(pattern.match, 'i')
      if (regex.test(value)) {
        return pattern.color
      }
    } catch {
      // 如果正则表达式无效，直接进行字符串包含检查
      if (value.toLowerCase().includes(pattern.match.toLowerCase())) {
        return pattern.color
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
export const tagTransformer: ColumnTransformer<TagParams> = (params, column, globalConfig) => {
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  return {
    ...column,
    render: (value: unknown) => {
      if (value === null) {
        return nullText
      }
      if (value === undefined) {
        return undefinedText
      }

      const stringValue = typeof value === 'string' ? value : String(value)
      if (stringValue.trim() === '') {
        return emptyText
      }

      const config = params[stringValue]

      // 如果没有配置，返回默认标签
      if (config === undefined) {
        return <Tag>{stringValue}</Tag>
      }

      // 获取颜色（优先使用具体配置，其次使用模式匹配）
      let color: TagProps['color'] = config.color
      if (!color && config.pattern) {
        color = getColorByPattern(stringValue, config.pattern)
      }

      const { text = stringValue } = config
      return <Tag color={color}>{text}</Tag>
    },
  }
}
