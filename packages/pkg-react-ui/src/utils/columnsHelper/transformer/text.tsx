import type { BaseParams, ColumnTransformer } from '../types'

import { Tooltip, type TooltipProps } from 'antd'
import type { ReactNode } from 'react'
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

export const textTransformer: ColumnTransformer<TextParams> = (params, column, globalConfig) => {
  const { multiple = false } = params

  // 解析空值配置：params 覆盖全局配置
  const nullText = params.nullText ?? globalConfig.nullText
  const undefinedText = params.undefinedText ?? globalConfig.undefinedText
  const emptyText = params.emptyText ?? globalConfig.emptyText

  return {
    ...column,
    render: (value: unknown) => {
      // 处理空值
      if (value === null) return nullText
      if (value === undefined) return undefinedText

      const stringValue = (typeof value === 'string' ? value : String(value)).trim()
      if (stringValue === '') return emptyText

      let formattedValue: ReactNode
      if (multiple && stringValue.includes('\n')) {
        formattedValue = stringValue.split('\n').map((line, index) => (
          <Fragment key={line}>
            {index > 0 && <br />}
            {line}
          </Fragment>
        ))
      } else {
        formattedValue = stringValue
      }
      return (
        <Tooltip placement={params.placement ?? 'topLeft'} title={stringValue}>
          {formattedValue}
        </Tooltip>
      )
    },
  }
}
