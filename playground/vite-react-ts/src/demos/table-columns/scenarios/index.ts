import { userManagementColumnsPlus as userCols } from './userManagement'
import { orderManagementColumnsPlus as orderCols } from './orderManagement'
import { productManagementColumnsPlus as productCols } from './productManagement'
import { financeAccountColumnsPlus as financeCols } from './financeAccount'
import { contentManagementColumnsPlus as contentCols } from './contentManagement'

export { userCols as userManagementColumnsPlus }
export { orderCols as orderManagementColumnsPlus }
export { productCols as productManagementColumnsPlus }
export { financeCols as financeAccountColumnsPlus }
export { contentCols as contentManagementColumnsPlus }

export const scenarios = [
  {
    key: 'user',
    label: '用户管理',
    columnsPlus: userCols,
  },
  {
    key: 'order',
    label: '订单管理',
    columnsPlus: orderCols,
  },
  {
    key: 'product',
    label: '产品管理',
    columnsPlus: productCols,
  },
  {
    key: 'finance',
    label: '金融账户',
    columnsPlus: financeCols,
  },
  {
    key: 'content',
    label: '内容管理',
    columnsPlus: contentCols,
  },
] as const