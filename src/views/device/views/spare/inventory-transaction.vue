<template>
  <div class="inventory-transaction-container">
    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="queryParams" :inline="true" ref="queryFormRef">
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="queryParams.materialCode" placeholder="编码" clearable />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="queryParams.materialName" placeholder="名称" clearable />
        </el-form-item>
        <el-form-item label="SAP编码" prop="sapCode">
          <el-input v-model="queryParams.sapCode" placeholder="SAP" clearable />
        </el-form-item>
        <el-form-item label="类型" prop="type">
          <el-select v-model="queryParams.type" placeholder="全部" clearable>
            <el-option label="全部" value="" />
            <el-option
              v-for="item in typeOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="仓库" prop="warehouseId">
          <el-select v-model="queryParams.warehouseId" placeholder="全部" clearable>
            <el-option label="全部" value="" />
            <el-option
              v-for="item in warehouseOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="一级批次" prop="batchLevel1">
          <el-input v-model="queryParams.batchLevel1" placeholder="批次" clearable />
        </el-form-item>
        <el-form-item label="二级批次" prop="batchLevel2">
          <el-input v-model="queryParams.batchLevel2" placeholder="批次" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleQuery">
            <el-icon><Search /></el-icon>查询
          </el-button>
          <el-button @click="handleReset">
            <el-icon><Refresh /></el-icon>重置
          </el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 数据表格 -->
    <div class="table-wrapper">
      <el-table
        :data="tableData"
        border
        stripe
        v-loading="loading"
        style="width: 100%"
      >
        <el-table-column type="index" label="序号" width="60" align="center" />
        <el-table-column prop="transactionTime" label="时间" min-width="160" />
        <el-table-column prop="type" label="类型" width="100" align="center">
          <template #default="{ row }">
            <el-tag :type="typeTagMap[row.type] || 'info'" size="small">
              {{ typeTextMap[row.type] || row.type }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="materialCode" label="物料编码" min-width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="140" />
        <el-table-column prop="sapCode" label="SAP编码" min-width="130" />
        <el-table-column prop="specModel" label="规格型号" min-width="120" />
        <el-table-column prop="warehouseName" label="仓库" min-width="120" />
        <el-table-column prop="batchLevel1" label="一级批次号" min-width="160" />
        <el-table-column prop="batchLevel2" label="二级批次号" min-width="180" />
        <el-table-column prop="changeQty" label="变动数量" width="90" align="center">
          <template #default="{ row }">
            <span :style="{ color: row.changeQty >= 0 ? '#67c23a' : '#f56c6c' }">
              {{ row.changeQty >= 0 ? '+' + row.changeQty : row.changeQty }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="afterTotalQty" label="变动后总数" width="100" align="center" />
        <el-table-column prop="operator" label="操作人" width="90" align="center" />
        <el-table-column prop="remark" label="备注" min-width="140" />
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="queryParams.current"
          v-model:page-size="queryParams.size"
          :page-sizes="[10, 20, 50, 100]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { Search, Refresh } from '@element-plus/icons-vue'
import { getInventoryTransactionPage } from '@/api/device/inventorytransaction'

// 类型选项
const typeOptions = [
  { label: '入库', value: '1' },
  { label: '出库', value: '2' },
  { label: '调拨入库', value: '3' },
  { label: '调拨出库', value: '4' }
]

// 类型文字映射
const typeTextMap = {
  '1': '入库',
  '2': '出库',
  '3': '调拨入库',
  '4': '调拨出库'
}

// 类型标签颜色映射
const typeTagMap = {
  '1': 'success',
  '2': 'danger',
  '3': 'warning',
  '4': 'info'
}

// 仓库选项（与 inventory-info.vue 保持一致）
const warehouseOptions = ref([])

// 查询参数
const queryParams = reactive({
  current: 1,
  size: 10,
  materialCode: '',
  materialName: '',
  sapCode: '',
  type: '',
  warehouseId: '',
  batchLevel1: '',
  batchLevel2: ''
})

// 表格数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)
const queryFormRef = ref(null)

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const res = await getInventoryTransactionPage(queryParams)
    if (res.code === 200 || res.code === 0) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    console.error('获取库存变动列表失败:', error)
  } finally {
    loading.value = false
  }
}

// 查询
const handleQuery = () => {
  queryParams.current = 1
  getList()
}

// 重置
const handleReset = () => {
  if (queryFormRef.value) {
    queryFormRef.value.resetFields()
  }
  queryParams.current = 1
  queryParams.size = 10
  queryParams.materialCode = ''
  queryParams.materialName = ''
  queryParams.sapCode = ''
  queryParams.type = ''
  queryParams.warehouseId = ''
  queryParams.batchLevel1 = ''
  queryParams.batchLevel2 = ''
  getList()
}

// 分页
const handleSizeChange = (val) => {
  queryParams.size = val
  getList()
}

const handleCurrentChange = (val) => {
  queryParams.current = val
  getList()
}

onMounted(() => {
  getList()
})
</script>

<style lang="scss" scoped>
.inventory-transaction-container {
  padding: 20px;
  background: #fff;

  .search-form {
    padding: 20px;
    background: #fafafa;
    border-radius: 4px;
    margin-bottom: 20px;

    .el-form-item {
      margin-bottom: 10px;
    }

    .el-input {
      width: 160px;
    }

    .el-select {
      width: 160px;
    }
  }

  .table-wrapper {
    .pagination-wrapper {
      display: flex;
      justify-content: flex-end;
      margin-top: 20px;
    }
  }
}
</style>
