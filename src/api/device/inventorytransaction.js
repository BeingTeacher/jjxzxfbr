import request from '@/utils/request'

// 分页查询库存变动记录
export function getInventoryTransactionPage(data) {
  return request({
    url: '/device/inventorytransaction/page',
    method: 'post',
    data
  })
}
