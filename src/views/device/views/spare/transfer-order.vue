<template>
  <div class="transfer-order-container">
    <!-- 待处理调拨单 -->
    <div class="section">
      <div class="section-header">
        <h3 class="section-title">待处理调拨单</h3>
      </div>
      <div class="table-wrapper">
        <el-table
          :data="pendingList"
          border
          stripe
          v-loading="pendingLoading"
          style="width: 100%"
        >
          <el-table-column prop="orderNo" label="单号" min-width="140" />
          <el-table-column prop="outWarehouseName" label="调出仓库" min-width="120" />
          <el-table-column prop="inWarehouseName" label="调入仓库" min-width="120" />
          <el-table-column prop="materialCode" label="物料编码" min-width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="140" />
          <el-table-column prop="specModel" label="规格型号" min-width="100" />
          <el-table-column prop="sapCode" label="SAP编码" min-width="130" />
          <el-table-column prop="batchLevel2" label="二级批次" min-width="160" />
          <el-table-column prop="quantity" label="数量" width="70" align="center" />
          <el-table-column prop="receiver" label="收货人" width="80" align="center" />
          <el-table-column prop="statusText" label="状态" width="80" align="center" />
          <el-table-column prop="applyTime" label="申请时间" min-width="160" />
          <el-table-column prop="applicant" label="申请人" width="80" align="center" />
          <el-table-column label="操作" width="150" fixed="right" align="center">
            <template #default="{ row }">
              <el-button type="success" size="small" @click="handleAccept(row)">接收</el-button>
              <el-button type="danger" size="small" @click="handleReject(row)">拒绝</el-button>
            </template>
          </el-table-column>
        </el-table>
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="pendingParams.current"
            v-model:page-size="pendingParams.size"
            :page-sizes="[10, 20, 50, 100]"
            :total="pendingTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handlePendingSizeChange"
            @current-change="handlePendingCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 调拨记录 -->
    <div class="section">
      <div class="section-header">
        <h3 class="section-title">调拨记录</h3>
      </div>
      <!-- 搜索表单 -->
      <div class="search-form">
        <el-form :model="recordParams" :inline="true" ref="recordFormRef">
          <el-form-item label="单号" prop="orderNo">
            <el-input v-model="recordParams.orderNo" placeholder="单号" clearable />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select v-model="recordParams.status" placeholder="全部" clearable>
              <el-option label="全部" value="" />
              <el-option label="已接收" value="1" />
              <el-option label="已拒绝" value="2" />
            </el-select>
          </el-form-item>
          <el-form-item label="调出仓库" prop="outWarehouseId">
            <el-select v-model="recordParams.outWarehouseId" placeholder="全部" clearable>
              <el-option label="全部" value="" />
              <el-option
                v-for="item in warehouseOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="调入仓库" prop="inWarehouseId">
            <el-select v-model="recordParams.inWarehouseId" placeholder="全部" clearable>
              <el-option label="全部" value="" />
              <el-option
                v-for="item in warehouseOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="物料编码" prop="materialCode">
            <el-input v-model="recordParams.materialCode" placeholder="编码" clearable />
          </el-form-item>
          <el-form-item label="名称" prop="materialName">
            <el-input v-model="recordParams.materialName" placeholder="名称" clearable />
          </el-form-item>
          <el-form-item label="规格型号" prop="specModel">
            <el-input v-model="recordParams.specModel" placeholder="规格" clearable />
          </el-form-item>
          <el-form-item label="SAP" prop="sapCode">
            <el-input v-model="recordParams.sapCode" placeholder="SAP" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="handleRecordQuery">
              <el-icon><Search /></el-icon>查询
            </el-button>
            <el-button @click="handleRecordReset">
              <el-icon><Refresh /></el-icon>重置
            </el-button>
          </el-form-item>
        </el-form>
      </div>
      <div class="table-wrapper">
        <el-table
          :data="recordList"
          border
          stripe
          v-loading="recordLoading"
          style="width: 100%"
        >
          <el-table-column prop="orderNo" label="单号" min-width="140" />
          <el-table-column prop="outWarehouseName" label="调出" min-width="120" />
          <el-table-column prop="inWarehouseName" label="调入" min-width="120" />
          <el-table-column prop="materialCode" label="物料编码" min-width="120" />
          <el-table-column prop="materialName" label="物料名称" min-width="140" />
          <el-table-column prop="specModel" label="规格型号" min-width="100" />
          <el-table-column prop="sapCode" label="SAP编码" min-width="130" />
          <el-table-column prop="batchLevel2" label="二级批次" min-width="160" />
          <el-table-column prop="quantity" label="数量" width="70" align="center" />
          <el-table-column prop="receiver" label="收货人" width="80" align="center" />
          <el-table-column prop="statusText" label="状态" width="80" align="center" />
          <el-table-column prop="applyTime" label="申请时间" min-width="160" />
          <el-table-column prop="handleTime" label="处理时间" min-width="160" />
          <el-table-column prop="handler" label="处理人" width="80" align="center" />
          <el-table-column prop="rejectReason" label="备注/拒绝原因" min-width="160" />
        </el-table>
        <div class="pagination-wrapper">
          <el-pagination
            v-model:current-page="recordParams.current"
            v-model:page-size="recordParams.size"
            :page-sizes="[10, 20, 50, 100]"
            :total="recordTotal"
            layout="total, sizes, prev, pager, next, jumper"
            @size-change="handleRecordSizeChange"
            @current-change="handleRecordCurrentChange"
          />
        </div>
      </div>
    </div>

    <!-- 拒绝原因弹窗 -->
    <el-dialog
      v-model="rejectDialogVisible"
      title="拒绝原因"
      width="500px"
      :close-on-click-modal="false"
      @close="handleRejectDialogClose"
    >
      <el-form :model="rejectForm" :rules="rejectRules" ref="rejectFormRef" label-width="100px">
        <el-form-item label="拒绝原因" prop="rejectReason">
          <el-input
            v-model="rejectForm.rejectReason"
            type="textarea"
            :rows="4"
            :maxlength="500"
            show-word-limit
            placeholder="请输入拒绝原因"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleRejectConfirm" :loading="rejectLoading">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Search, Refresh } from '@element-plus/icons-vue'
import {
  getTransferOrderPage,
  acceptTransferOrder,
  rejectTransferOrder
} from '@/api/device/transferorder'

// ==================== 待处理调拨单 ====================
const pendingParams = reactive({
  current: 1,
  size: 10,
  status: 0
})
const pendingList = ref([])
const pendingTotal = ref(0)
const pendingLoading = ref(false)

const getPendingList = async () => {
  pendingLoading.value = true
  try {
    const res = await getTransferOrderPage(pendingParams)
    if (res.code === 200 || res.code === 0) {
      pendingList.value = res.data.records || []
      pendingTotal.value = res.data.total || 0
    }
  } catch (error) {
    console.error('获取待处理调拨单失败:', error)
  } finally {
    pendingLoading.value = false
  }
}

const handlePendingSizeChange = (val) => {
  pendingParams.size = val
  getPendingList()
}

const handlePendingCurrentChange = (val) => {
  pendingParams.current = val
  getPendingList()
}

// ==================== 调拨记录 ====================
const recordParams = reactive({
  current: 1,
  size: 10,
  statusList: [1, 2],
  orderNo: '',
  status: '',
  outWarehouseId: '',
  inWarehouseId: '',
  materialCode: '',
  materialName: '',
  specModel: '',
  sapCode: ''
})
const recordList = ref([])
const recordTotal = ref(0)
const recordLoading = ref(false)
const recordFormRef = ref(null)
const warehouseOptions = ref([])

const getRecordList = async () => {
  recordLoading.value = true
  try {
    const params = { ...recordParams }
    if (params.status) {
      params.statusList = [Number(params.status)]
    } else {
      params.statusList = [1, 2]
    }
    delete params.status
    const res = await getTransferOrderPage(params)
    if (res.code === 200 || res.code === 0) {
      recordList.value = res.data.records || []
      recordTotal.value = res.data.total || 0
    }
  } catch (error) {
    console.error('获取调拨记录失败:', error)
  } finally {
    recordLoading.value = false
  }
}

const handleRecordQuery = () => {
  recordParams.current = 1
  getRecordList()
}

const handleRecordReset = () => {
  if (recordFormRef.value) {
    recordFormRef.value.resetFields()
  }
  recordParams.current = 1
  recordParams.size = 10
  recordParams.orderNo = ''
  recordParams.status = ''
  recordParams.outWarehouseId = ''
  recordParams.inWarehouseId = ''
  recordParams.materialCode = ''
  recordParams.materialName = ''
  recordParams.specModel = ''
  recordParams.sapCode = ''
  getRecordList()
}

const handleRecordSizeChange = (val) => {
  recordParams.size = val
  getRecordList()
}

const handleRecordCurrentChange = (val) => {
  recordParams.current = val
  getRecordList()
}

// ==================== 接收 ====================
const handleAccept = async (row) => {
  try {
    const res = await acceptTransferOrder({ id: row.id })
    if (res.code === 200 || res.code === 0) {
      ElMessage.success('接收成功')
      getPendingList()
      getRecordList()
    }
  } catch (error) {
    console.error('接收失败:', error)
  }
}

// ==================== 拒绝 ====================
const rejectDialogVisible = ref(false)
const rejectLoading = ref(false)
const rejectFormRef = ref(null)
const currentRejectRow = ref(null)

const rejectForm = reactive({
  rejectReason: ''
})

const rejectRules = {
  rejectReason: [{ required: true, message: '请输入拒绝原因', trigger: 'blur' }]
}

const handleReject = (row) => {
  currentRejectRow.value = row
  rejectForm.rejectReason = ''
  rejectDialogVisible.value = true
}

const handleRejectConfirm = async () => {
  if (!rejectFormRef.value) return
  await rejectFormRef.value.validate(async (valid) => {
    if (valid) {
      rejectLoading.value = true
      try {
        const res = await rejectTransferOrder({
          id: currentRejectRow.value.id,
          rejectReason: rejectForm.rejectReason
        })
        if (res.code === 200 || res.code === 0) {
          ElMessage.success('拒绝成功')
          rejectDialogVisible.value = false
          getPendingList()
          getRecordList()
        }
      } catch (error) {
        console.error('拒绝失败:', error)
      } finally {
        rejectLoading.value = false
      }
    }
  })
}

const handleRejectDialogClose = () => {
  rejectForm.rejectReason = ''
  if (rejectFormRef.value) {
    rejectFormRef.value.clearValidate()
  }
}

// ==================== 初始化 ====================
onMounted(() => {
  getPendingList()
  getRecordList()
})
</script>

<style lang="scss" scoped>
.transfer-order-container {
  padding: 20px;
  background: #fff;

  .section {
    margin-bottom: 30px;

    .section-header {
      margin-bottom: 15px;

      .section-title {
        font-size: 16px;
        font-weight: bold;
        color: #333;
        margin: 0;
        padding-left: 10px;
        border-left: 3px solid #409eff;
      }
    }
  }

  .search-form {
    padding: 20px;
    background: #fafafa;
    border-radius: 4px;
    margin-bottom: 15px;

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
