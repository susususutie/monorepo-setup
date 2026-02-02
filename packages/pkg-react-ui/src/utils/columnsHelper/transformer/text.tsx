import { type BaseParams, type ColumnTransformer } from '../types'

import { Tooltip, type TooltipProps } from 'antd'
import { Fragment } from 'react'

export type TextParams = BaseParams & {
  /**
   * 是否多行显示, 默认单行显示, 如果为 true, 则在 \n 处换行
   */
  multiple?: boolean
  /**
   * 气泡框位置, 默认 topLeft
   */
  placement?: TooltipProps['placement']
}

export const textTransformer: ColumnTransformer<TextParams> = (params = {}, column, globalConfig) => {
  const { multiple = false } = params
  
  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  const getEmptyText = (value: unknown): string => {
    if (value === null) return nullText
    if (value === undefined) return undefinedText
    return emptyText
  }

  return {
    ...column,
    render: (value: string, _record: any, _index: number) => {
      // 处理空值
      if (value === null || value === undefined || value === '') {
        return <Tooltip placement={params.placement ?? 'topLeft'} title={getEmptyText(value)}>{getEmptyText(value)}</Tooltip>
      }

      let formattedValue
      if (multiple && typeof value === 'string' && value.includes('\n')) {
        formattedValue = value.split('\n').map((line, index) => (
          <Fragment key={index}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))
      } else {
        formattedValue = value
      }
      return (
        <Tooltip placement={params.placement ?? 'topLeft'} title={formattedValue}>
          {formattedValue}
        </Tooltip>
      )
    },
  }
}
