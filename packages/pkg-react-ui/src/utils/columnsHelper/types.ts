/**
 * 表格列转换器类型定义
 * 提供类型安全的列配置增强功能
 */

import { type ColumnType } from 'antd/es/table'

// 导入所有 transformer 的参数类型
import { type MoneyParams } from './transformer/money'
import { type DateParams } from './transformer/date'
import { type StatusParams } from './transformer/status'
import { type NumberParams } from './transformer/number'
import { type BooleanParams } from './transformer/boolean'
import { type TextParams } from './transformer/text'
import { type ActionsParams } from './transformer/actions'
import { type TagParams } from './transformer/tag'
import { type AvatarParams } from './transformer/avatar'
import { type IntParams } from './transformer/int'

/**
 * 任意对象类型
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type AnyObject = Record<PropertyKey, any> // 'antd/es/_util/type'

/**
 * 内置值类型参数映射
 * 定义所有支持的值类型及其对应的参数类型
 */
export interface BuiltInValueParamsMap {
  /** 货币类型 */
  money: MoneyParams
  /** 货币类型别名 */
  currency: MoneyParams
  /** 日期类型 */
  date: DateParams
  /** 日期时间类型别名 */
  datetime: DateParams
  /** 状态类型 */
  status: StatusParams
  /** 数字类型 */
  number: NumberParams
  /** 布尔类型 */
  boolean: BooleanParams
  /** 布尔类型别名 */
  bool: BooleanParams
  /** 文本类型 */
  text: TextParams
  /** 操作按钮类型 */
  actions: ActionsParams
  /** 标签类型 */
  tag: TagParams
  /** 头像类型 */
  avatar: AvatarParams
  /** 整数类型 */
  int: IntParams
}

/**
 * 自定义值类型参数映射
 * 用于扩展自定义类型
 */
export interface CustomValueParamsMap {}

/**
 * 合并后的值类型参数映射
 */
export type ValueParamsMap = BuiltInValueParamsMap & CustomValueParamsMap

/**
 * 增强的列类型，支持类型安全的 valueType 和 valueParams
 * 通过交叉类型确保 valueType 和 valueParams 的类型匹配
 */
export type ColumnPlusType<RecordType = AnyObject> = ColumnType<RecordType> &
  Partial<
    {
      [K in keyof ValueParamsMap]: {
        /** 值类型，用于选择对应的转换器 */
        valueType: K
        /** 转换器参数，类型由 valueType 决定 */
        valueParams: ValueParamsMap[K]
      }
    }[keyof ValueParamsMap]
  >

/**
 * 假值类型
 */
type Falsy = false | null | undefined

/**
 * 增强的列组类型
 */
export type ColumnGroupPlusType<RecordType = AnyObject> = Omit<ColumnPlusType<RecordType>, 'dataIndex'> & {
  /** 子列配置 */
  children: ColumnsTypePlus<RecordType>
}

/**
 * 增强的列配置数组类型
 * 支持普通列、列组以及假值（会被过滤掉）
 */
export type ColumnsTypePlus<RecordType = AnyObject> = readonly (
  | Falsy
  | ColumnGroupPlusType<RecordType>
  | ColumnPlusType<RecordType>
)[]
/**
 * 全局配置接口
 * 用于配置空值的显示方式
 */
export interface GlobalConfig {
  /**
   * null 值专用占位符
   * @example 'N/A'
   */
  nullText?: string

  /**
   * undefined 值专用占位符
   * @example '未定义'
   */
  undefinedText?: string

  /**
   * 空字符串专用占位符
   * @default '-'
   * @example '空'
   */
  emptyText?: string

  /**
   * null 和 undefined 统一占位符
   * 优先级低于具体的 nullText 和 undefinedText
   * @example '无数据'
   */
  nillText?: string

  /**
   * 所有空值情况的统一占位符
   * 优先级最低的统一配置
   * @example '--'
   */
  allEmptyText?: string
}

/**
 * 解析后的内部全局配置（传递给 transformer 的纯净配置）
 * 只包含解析后的空值显示文本，不包含 nillText/allEmptyText 等简便配置
 * 用户不需要直接使用此类型，由 createHelper 内部解析生成
 */
export interface ResolvedGlobalConfig {
  /** null 值的显示文本 */
  nullText: string
  /** undefined 值的显示文本 */
  undefinedText: string
  /** 空字符串的显示文本 */
  emptyText: string
}

/**
 * 基础参数接口
 * 所有 transformer 参数类型都应继承此接口，以支持在 valueParams 中覆盖空值显示文本
 */
export interface BaseParams {
  /** 覆盖全局的 null 值显示文本 */
  nullText?: string
  /** 覆盖全局的 undefined 值显示文本 */
  undefinedText?: string
  /** 覆盖全局的空字符串显示文本 */
  emptyText?: string
}

/**
 * 列转换器函数类型
 * 用于将增强的列配置转换为 Ant Design 的列配置
 *
 * @template Params - 转换器参数类型
 * @template RecordType - 表格数据类型
 * @param params - 转换器参数
 * @param column - 原始列配置
 * @param resolvedGlobalConfig - 解析后的全局配置（只包含 nullText/undefinedText/emptyText）
 * @returns 转换后的列配置
 */
export type ColumnTransformer<Params = unknown, RecordType = AnyObject> = (
  params: Params,
  column: ColumnType<RecordType>,
  resolvedGlobalConfig: ResolvedGlobalConfig
) => ColumnType<RecordType>
