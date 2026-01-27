import { type ColumnTransformer } from '../types'
import { Avatar } from 'antd'
import type { AvatarProps } from 'antd'

export type AvatarParams = Pick<AvatarProps, 'size' | 'shape' | 'gap' | 'alt'>

// Avatar 头像转换器
export const avatarTransformer: ColumnTransformer<AvatarParams> = (params = {}, column) => {
  const { size = 'default', shape = 'circle', gap, alt } = params
  
  return {
    ...column,
    render: (value: string) => {
      return (
        <Avatar 
          size={size} 
          shape={shape} 
          gap={gap}
          alt={alt}
          src={value} 
        />
      )
    },
  }
}
