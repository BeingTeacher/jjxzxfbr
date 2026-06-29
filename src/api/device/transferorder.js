import request from '@/utils/request'

// 分页查询调拨单
export function getTransferOrderPage(data) {
  return request({
    url: '/device/transferOrder/page',
    method: 'post',
    data
  })
}

// 接收调拨单
export function acceptTransferOrder(data) {
  return request({
    url: '/device/transferOrder/accept',
    method: 'post',
    data
  })
}

// 拒绝调拨单
export function rejectTransferOrder(data) {
  return request({
    url: '/device/transferOrder/reject',
    method: 'post',
    data
  })
}
