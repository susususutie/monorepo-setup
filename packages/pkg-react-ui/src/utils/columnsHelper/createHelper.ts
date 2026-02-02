/**
 * 表格列转换器帮助器
 * 提供可扩展的列数据转换功能，支持自定义转换器注册
 */

import { type ColumnGroupType, type ColumnType, type ColumnsType } from 'antd/es/table'
import { booleanTransformer } from './transformer/boolean'
import { dateTransformer } from './transformer/date'
import { moneyTransformer } from './transformer/money'
import { numberTransformer } from './transformer/number'
import { avatarTransformer } from './transformer/avatar'
import { intTransformer } from './transformer/int'
import { statusTransformer } from './transformer/status'
import { tagTransformer } from './transformer/tag'
import { textTransformer } from './transformer/text'
import actionsTransformer from './transformer/actions'
import {
  type AnyObject,
  type BuiltInValueParamsMap,
  type ColumnTransformer,
  type ColumnsTypePlus,
  type GlobalConfig,
  type ResolvedGlobalConfig,
} from './types'

/**
 * 空值类型优先级配置常量
 */
const EMPTY_TEXT_PLACEHOLDER = {
  NULL: '-',
  UNDEFINED: '-',
  EMPTY_STRING: '-',
} as const

export default function createHelper() {
  /* 1. 私有注册表 */
  const transformerStore = new Map<string, ColumnTransformer>()

  /* 2. 全局配置（直接保存解析后的配置，供 transformer 使用） */
  let globalConfig: ResolvedGlobalConfig = {
    nullText: EMPTY_TEXT_PLACEHOLDER.NULL,
    undefinedText: EMPTY_TEXT_PLACEHOLDER.UNDEFINED,
    emptyText: EMPTY_TEXT_PLACEHOLDER.EMPTY_STRING,
  }

  /**
   * 解析用户全局配置为内部使用的精细化配置
   * 处理 nillText/allEmptyText 简便配置的优先级逻辑
   *
   * 优先级：user.xxx > user.nillText > user.allEmptyText > user.emptyText > '-'
   */
  const resolveGlobalConfig = (userConfig: GlobalConfig): ResolvedGlobalConfig => {
    const nullText =
      userConfig.nullText ??
      userConfig.nillText ??
      userConfig.allEmptyText ??
      userConfig.emptyText ??
      EMPTY_TEXT_PLACEHOLDER.NULL

    const undefinedText =
      userConfig.undefinedText ??
      userConfig.nillText ??
      userConfig.allEmptyText ??
      userConfig.emptyText ??
      EMPTY_TEXT_PLACEHOLDER.UNDEFINED

    const emptyText = userConfig.emptyText ?? userConfig.allEmptyText ?? EMPTY_TEXT_PLACEHOLDER.EMPTY_STRING

    return { nullText, undefinedText, emptyText }
  }

  /* 3. 内置策略（只读） */
  const builtInTransformer = {
    money: moneyTransformer,
    currency: moneyTransformer, // 别名
    date: dateTransformer,
    datetime: dateTransformer, // 别名
    status: statusTransformer,
    number: numberTransformer,
    boolean: booleanTransformer,
    bool: booleanTransformer, // 别名
    text: textTransformer,
    actions: actionsTransformer,
    tag: tagTransformer,
    avatar: avatarTransformer,
    int: intTransformer,
  } as Record<keyof BuiltInValueParamsMap, ColumnTransformer>

  /**
   * 转换列配置
   * 递归处理嵌套的列配置，应用相应的转换器
   */
  const transformColumnsPlus = <RecordType = AnyObject>(cols: ColumnsTypePlus<RecordType>): ColumnsType<RecordType> => {
    return cols
      .filter(col => !!col)
      .map(col => {
        const { valueType, valueParams, ...rest } = col

        if (!('dataIndex' in rest) && 'children' in rest) {
          const newChildren = transformColumnsPlus<RecordType>(rest.children)
          return { ...rest, children: newChildren } as ColumnGroupType<RecordType>
        }

        if (!valueType) return rest as ColumnType<RecordType>

        // 获取转换器（优先使用注册的，其次使用内置的）
        const columnsTransformer = (transformerStore.get(valueType) ??
          (builtInTransformer as Record<string, ColumnTransformer>)[valueType]) as ColumnTransformer<
          unknown,
          RecordType
        >

        if (typeof columnsTransformer !== 'function') {
          console.warn(`[createHelper] Transformer for valueType '${valueType}' not found or is not a function`)
          return rest as ColumnType<RecordType>
        }

        // 直接使用已解析的全局配置
        // 每个 transformer 按需处理 valueParams 中的空值覆盖逻辑
        return columnsTransformer(valueParams, rest, globalConfig)
      })
  }

  /* 4. 真正被导出的对象 */
  return Object.freeze({
    /**
     * 注册自定义值类型转换器
     * @param valueType - 值类型名称
     * @param transformer - 转换器函数
     * @throws 如果valueType为空或transformer不是函数
     *
     * @example
     * ```tsx
     * registerValueType('password', (params, column) => ({
     *   ...column,
     *   render: (value) => '*'.repeat(value?.length || 0)
     * }))
     * ```
     */
    registerValueType<P = unknown, RecordType = AnyObject>(
      valueType: string,
      transformer: ColumnTransformer<P, RecordType>
    ) {
      // 参数验证
      if (!valueType || typeof valueType !== 'string') {
        throw new Error('[createHelper.registerValueType] valueType must be a non-empty string')
      }

      if (typeof transformer !== 'function') {
        throw new Error('[createHelper.registerValueType] transformer must be a function')
      }

      // 检查是否覆盖内置类型
      const builtInKeys = Object.keys(builtInTransformer) as (keyof BuiltInValueParamsMap)[]
      if (builtInKeys.includes(valueType as keyof BuiltInValueParamsMap)) {
        console.warn(`[createHelper.registerValueType] Overriding built-in transformer for valueType '${valueType}'`)
      }

      transformerStore.set(valueType, transformer as ColumnTransformer)
    },

    /**
     * 转换表格列配置
     * @param cols - 增强的列配置数组
     * @returns Ant Design 表格列配置
     *
     * @example
     * ```tsx
     * const columns = transformTableColumns([
     *   {
     *     title: '金额',
     *     dataIndex: 'amount',
     *     valueType: 'money',
     *     valueParams: { currency: 'CNY' }
     *   }
     * ])
     * ```
     */
    transformTableColumns<RecordType = AnyObject>(cols: ColumnsTypePlus<RecordType>): ColumnsType<RecordType> {
      try {
        return transformColumnsPlus(cols)
      } catch (error) {
        console.error('[createHelper.transformTableColumns] Error transforming columns:', error)
        // 发生错误时返回原始配置，避免页面崩溃
        return cols.filter(Boolean) as ColumnsType<RecordType>
      }
    },

    /**
     * 设置全局配置
     * @param config - 全局配置对象
     *
     * @example
     * ```tsx
     * setGlobalConfig({
     *   nullText: 'N/A',
     *   undefinedText: 'Unknown',
     *   emptyText: 'Empty'
     * })
     * ```
     */
    setGlobalConfig(config: Partial<GlobalConfig>) {
      // 验证配置对象（只验证解析后的字段）
      if (config.nullText !== undefined && typeof config.nullText !== 'string') {
        console.warn('[createHelper.setGlobalConfig] nullText must be a string')
        delete config.nullText
      }
      if (config.undefinedText !== undefined && typeof config.undefinedText !== 'string') {
        console.warn('[createHelper.setGlobalConfig] undefinedText must be a string')
        delete config.undefinedText
      }
      if (config.emptyText !== undefined && typeof config.emptyText !== 'string') {
        console.warn('[createHelper.setGlobalConfig] emptyText must be a string')
        delete config.emptyText
      }

      // 合并配置并解析为内部格式
      const mergedConfig: GlobalConfig = {
        nullText: globalConfig.nullText,
        undefinedText: globalConfig.undefinedText,
        emptyText: globalConfig.emptyText,
        ...config,
      }
      globalConfig = resolveGlobalConfig(mergedConfig)
    },

    /**
     * 获取当前全局配置（解析后的配置）
     * @returns 当前全局配置的深拷贝（只含 nullText/undefinedText/emptyText）
     */
    getGlobalConfig(): ResolvedGlobalConfig {
      return { ...globalConfig }
    },

    /**
     * 获取所有已注册的转换器类型
     * @returns 转换器类型数组
     */
    getRegisteredTypes() {
      return {
        builtIn: Object.keys(builtInTransformer) as (keyof BuiltInValueParamsMap)[],
        custom: Array.from(transformerStore.keys()).filter(key => !(key in builtInTransformer)),
      }
    },
  })
}
