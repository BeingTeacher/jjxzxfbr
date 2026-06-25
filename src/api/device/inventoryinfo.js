import request from '@/utils/request'

// 分页查询库存信息
export function getInventoryInfoPage(params) {
  return request({
    url: '/device/inventoryinfo/page',
    method: 'get',
    params
  })
}

// 获取库存信息详情
export function getInventoryInfoDetail(params) {
  return request({
    url: '/device/inventoryinfo/detail',
    method: 'get',
    params
  })
}

// 新增或修改库存信息
export function saveOrUpdateInventoryInfo(data) {
  return request({
    url: '/device/inventoryinfo/saveOrUpdate',
    method: 'post',
    data
  })
}

// 删除库存信息
export function deleteInventoryInfo(data) {
  return request({
    url: '/device/inventoryinfo/delete',
    method: 'post',
    data
  })
}
