import { type ColumnTransformer } from '../types'
import { isValidElement } from 'react'
import { Space, type SpaceProps } from 'antd'

export interface ActionsParams {
  size?: SpaceProps['size']
  split?: SpaceProps['split']
}

// 操作转换器
const actionsTransformer: ColumnTransformer<ActionsParams> = (params = {}, column, globalConfig) => {
  const { size = 'small', split = null } = params
  const { emptyText } = globalConfig
  const originalRender = column.render

  return {
    ...column,
    render: (value, record, index) => {
      const originalChildren = originalRender?.(value, record, index)
      if (!originalChildren) {
        return emptyText
      }

      if (Array.isArray(originalChildren)) {
        const validChildren = originalChildren.filter(isValidElement)
        if (validChildren.length === 0) {
          return emptyText
        }
        return (
          <Space size={size} split={split}>
            {validChildren}
          </Space>
        )
      }

      return originalChildren
    },
  }
}

export default actionsTransformer
