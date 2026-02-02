import { type BaseParams, type ColumnTransformer } from '../types'

export interface NumberParams extends BaseParams {
  precision?: number
  thousandsSeparator?: boolean
}

// 数字格式化
export const numberTransformer: ColumnTransformer<NumberParams> = (params = {}, column, globalConfig) => {
  const { precision = 2, thousandsSeparator = true } = params
  
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  return {
    ...column,
    render: (value: number | string | null | undefined) => {
      if (value === null) {
        return nullText
      }
      if (value === undefined) {
        return undefinedText
      }
      if (value === '') {
        return emptyText
      }

      const numValue = typeof value === 'string' ? parseFloat(value) : value
      if (isNaN(numValue)) {
        return value
      }

      if (thousandsSeparator) {
        return numValue.toLocaleString('zh-CN', {
          minimumFractionDigits: precision,
          maximumFractionDigits: precision,
        })
      }

      return numValue.toFixed(precision)
    },
  }
}
