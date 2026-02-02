import createHelper from './createHelper'

// 单例
const helper = createHelper()
export const registerValueType = helper.registerValueType.bind(helper)
export const tableColumnsTransformer = helper.transformTableColumns.bind(helper)
export const setGlobalConfig = helper.setGlobalConfig.bind(helper)
export const getGlobalConfig = helper.getGlobalConfig.bind(helper)
export { helper as columnsHelper }
export default helper
export {
  type ColumnsTypePlus,
  type ColumnPlusType,
  type ColumnGroupPlusType,
  type CustomValueParamsMap,
  type GlobalConfig,
  type BaseParams,
} from './types'
