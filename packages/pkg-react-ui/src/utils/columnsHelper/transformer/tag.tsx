import { type ColumnTransformer } from '../types'
import { Tag } from 'antd'

export interface TagConfig {
  color?: string
  text?: string
}

export type TagParams = Record<string, TagConfig>

// Tag 标签转换器
export const tagTransformer: ColumnTransformer<TagParams> = (params = {}, column) => {
  return {
    ...column,
    render: (value: string) => {
      const config = params[value]
      if (!config) {
        return <Tag>{value}</Tag>
      }
      
      const { color, text = value } = config
      return <Tag color={color}>{text}</Tag>
    },
  }
}
