import { type ColumnTransformer } from '../types'

export interface IntParams {
  /**
   * 是否显示千分位分隔符
   * @default true
   */
  thousandsSeparator?: boolean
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
   * 当值为空(null/undefined/空字符串)时的显示文本
   * @default '-'
   */
  emptyText?: string
}

// 整数转换器
export const intTransformer: ColumnTransformer<IntParams> = (params = {}, column) => {
  const {
    thousandsSeparator = true,
    min,
    minText = '-',
    max,
    maxText = '-',
    prefix = '',
    suffix = '',
    emptyText = '-'
  } = params

  return {
    ...column,
    render: (value: number | string) => {
      // 处理空值
      if (value === null || value === undefined || value === '') {
        return emptyText
      }

      // 转换为数字
      const numValue = typeof value === 'string' ? parseInt(value, 10) : Math.floor(value)
      
      // 检查是否为有效数字
      if (isNaN(numValue)) {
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
      let formattedValue: string
      if (thousandsSeparator) {
        formattedValue = numValue.toLocaleString('zh-CN')
      } else {
        formattedValue = String(numValue)
      }

      return `${prefix}${formattedValue}${suffix}`
    },
  }
}
