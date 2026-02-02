import { type BaseParams, type ColumnTransformer } from '../types'

export type StatusParams = BaseParams & Record<string | number, string | number>

// 状态转换器
export const statusTransformer: ColumnTransformer<StatusParams> = (params, column, globalConfig) => {
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  return {
    ...column,
    render: (value: string | number | null | undefined) => {
      if (value === null) return nullText
      if (value === undefined) return undefinedText
      if (value === '') return emptyText
      return params[value] ?? value
    },
  }
}
