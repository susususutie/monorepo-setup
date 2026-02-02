/**
 * 整数转换器
 * 提供整数格式化功能，包括千分位分隔符、边界值处理、前后缀等
 */

import { type BaseParams, type ColumnTransformer } from '../types'

export interface IntParams extends BaseParams {
  /**
   * 是否显示千分位分隔符
   * @default true
   */
  thousandsSeparator?: boolean
  /**
   * 小数位数（0表示纯整数）
   * @default 0
   */
  decimalPlaces?: number
  /**
   * 最小值，低于此值显示为指定文本
   */
  min?: number
  /**
   * 最小值时的显示文本
   * @default '-'
   */
  minText?: string
  /**
   * 最大值，高于此值显示为指定文本
   */
  max?: number
  /**
   * 最大值时的显示文本
   * @default '-'
   */
  maxText?: string
  /**
   * 前缀文本
   */
  prefix?: string
  /**
   * 后缀文本
   */
  suffix?: string
  /**
   * 区域设置，影响数字格式
   * @default 'zh-CN'
   */
  locale?: string
}

/**
 * 安全地将值转换为整数
 */
const safeParseInt = (value: string | number): number | null => {
  if (typeof value === 'number') {
    return Number.isInteger(value) ? value : Math.floor(value)
  }

  if (typeof value === 'string') {
    // 移除空格和非数字字符（除了负号和小数点）
    const cleanValue = value.trim()

    // 处理科学计数法
    if (cleanValue.includes('e') || cleanValue.includes('E')) {
      const num = Number(cleanValue)
      return Number.isNaN(num) ? null : Math.floor(num)
    }

    // 普通数字解析
    const num = Number(cleanValue)
    return Number.isNaN(num) ? null : Math.floor(num)
  }

  return null
}

/**
 * 使用Intl.NumberFormat格式化数字
 */
const formatNumber = (value: number, options: {
  thousandsSeparator: boolean
  decimalPlaces: number
  locale: string
}): string => {
  try {
    const formatter = new Intl.NumberFormat(options.locale, {
      minimumFractionDigits: options.decimalPlaces,
      maximumFractionDigits: options.decimalPlaces,
      useGrouping: options.thousandsSeparator
    })
    return formatter.format(value)
  } catch {
    // 如果Intl不支持，回退到toLocaleString
    console.warn('[intTransformer] Intl.NumberFormat not supported, falling back to toLocaleString')
    return value.toLocaleString(options.locale, {
      minimumFractionDigits: options.decimalPlaces,
      maximumFractionDigits: options.decimalPlaces
    })
  }
}

/**
 * 整数转换器
 *
 * @example
 * ```tsx
 * {
 *   title: '数量',
 *   dataIndex: 'count',
 *   valueType: 'int',
 *   valueParams: {
 *     thousandsSeparator: true,
 *     min: 0,
 *     minText: '暂无',
 *     suffix: '件'
 *   }
 * }
 * ```
 */
export const intTransformer: ColumnTransformer<IntParams> = (params = {}, column, globalConfig) => {
  const {
    thousandsSeparator = true,
    decimalPlaces = 0,
    min,
    minText = '-',
    max,
    maxText = '-',
    prefix = '',
    suffix = '',
    locale = 'zh-CN'
  } = params
  
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  return {
    ...column,
    render: (value: number | string | null | undefined) => {
      // 处理空值 - 精细化区分
      if (value === null) {
        return nullText
      }
      if (value === undefined) {
        return undefinedText
      }
      if (value === '') {
        return emptyText
      }

      // 安全转换为整数
      const numValue = safeParseInt(value)

      // 检查是否为有效数字
      if (numValue === null) {
        return String(value)
      }

      // 检查最小值
      if (min !== undefined && numValue < min) {
        return minText
      }

      // 检查最大值
      if (max !== undefined && numValue > max) {
        return maxText
      }

      // 格式化显示
      const formattedValue = formatNumber(numValue, {
        thousandsSeparator,
        decimalPlaces,
        locale
      })

      return `${prefix}${formattedValue}${suffix}`
    },
  }
}
