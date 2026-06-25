<template>
  <div class="inventory-info-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h3 class="page-title">库存信息</h3>
      <div class="header-actions">
        <el-button type="primary" @click="handleAdd">
          <el-icon><Plus /></el-icon>新增
        </el-button>
        <el-button @click="handleImport">
          <el-icon><Upload /></el-icon>导入
        </el-button>
      </div>
    </div>

    <!-- 搜索表单 -->
    <div class="search-form">
      <el-form :model="queryParams" :inline="true" ref="queryFormRef">
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="queryParams.materialCode" placeholder="编码" clearable />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="queryParams.materialName" placeholder="名称" clearable />
        </el-form-item>
        <el-form-item label="规格型号" prop="specModel">
          <el-input v-model="queryParams.specModel" placeholder="规格" clearable />
        </el-form-item>
        <el-form-item label="SAP编码" prop="sapCode">
          <el-input v-model="queryParams.sapCode" placeholder="SAP" clearable />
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
        <el-table-column prop="materialCode" label="物料编码" min-width="120" />
        <el-table-column prop="materialName" label="物料名称" min-width="140" />
        <el-table-column prop="specModel" label="规格型号" min-width="120" />
        <el-table-column prop="sapCode" label="SAP编码" min-width="130" />
        <el-table-column prop="warehouseName" label="仓库" min-width="120" />
        <el-table-column prop="batchLevel1" label="一级批次" min-width="150" />
        <el-table-column prop="batchLevel2" label="二级批次" min-width="160" />
        <el-table-column prop="totalQty" label="总数" width="70" align="center" />
        <el-table-column prop="availableQty" label="可用" width="70" align="center" />
        <el-table-column prop="lockedQty" label="锁定" width="70" align="center" />
        <el-table-column prop="updateTime" label="更新时间" min-width="160" />
        <el-table-column label="操作" width="160" fixed="right" align="center">
          <template #default="{ row }">
            <el-button type="primary" size="small" @click="handleInventory(row)">盘点</el-button>
            <el-button type="info" size="small" @click="handleQrCode(row)">二维码</el-button>
          </template>
        </el-table-column>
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

    <!-- 新增/编辑弹窗 -->
    <el-dialog
      v-model="dialogVisible"
      :title="dialogTitle"
      width="600px"
      :close-on-click-modal="false"
      @close="handleDialogClose"
    >
      <el-form
        :model="formData"
        :rules="formRules"
        ref="formRef"
        label-width="100px"
      >
        <el-form-item label="物料编码" prop="materialCode">
          <el-input v-model="formData.materialCode" placeholder="请输入物料编码" />
        </el-form-item>
        <el-form-item label="物料名称" prop="materialName">
          <el-input v-model="formData.materialName" placeholder="请输入物料名称" />
        </el-form-item>
        <el-form-item label="规格型号" prop="specModel">
          <el-input v-model="formData.specModel" placeholder="请输入规格型号" />
        </el-form-item>
        <el-form-item label="SAP编码" prop="sapCode">
          <el-input v-model="formData.sapCode" placeholder="请输入SAP编码" />
        </el-form-item>
        <el-form-item label="仓库" prop="warehouseId">
          <el-select v-model="formData.warehouseId" placeholder="请选择仓库" style="width: 100%">
            <el-option
              v-for="item in warehouseOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="一级批次" prop="batchLevel1">
          <el-input v-model="formData.batchLevel1" placeholder="请输入一级批次" />
        </el-form-item>
        <el-form-item label="二级批次" prop="batchLevel2">
          <el-input v-model="formData.batchLevel2" placeholder="请输入二级批次" />
        </el-form-item>
        <el-form-item label="总数" prop="totalQty">
          <el-input-number v-model="formData.totalQty" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="可用数量" prop="availableQty">
          <el-input-number v-model="formData.availableQty" :min="0" style="width: 100%" />
        </el-form-item>
        <el-form-item label="锁定数量" prop="lockedQty">
          <el-input-number v-model="formData.lockedQty" :min="0" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitLoading">确定</el-button>
      </template>
    </el-dialog>

    <!-- 二维码弹窗 -->
    <el-dialog v-model="qrCodeVisible" title="二维码" width="400px">
      <div class="qr-code-wrapper">
        <div ref="qrCodeRef" class="qr-code-content"></div>
        <p class="qr-code-text">{{ currentRow.materialCode }} - {{ currentRow.materialName }}</p>
      </div>
    </el-dialog>
  </div>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Plus, Upload, Search, Refresh } from '@element-plus/icons-vue'
import {
  getInventoryInfoPage,
  getInventoryInfoDetail,
  saveOrUpdateInventoryInfo,
  deleteInventoryInfo
} from '@/api/device/inventoryinfo'

// 查询参数
const queryParams = reactive({
  current: 1,
  size: 10,
  materialCode: '',
  materialName: '',
  specModel: '',
  sapCode: '',
  warehouseId: '',
  batchLevel1: '',
  batchLevel2: ''
})

// 仓库选项
const warehouseOptions = ref([])

// 表格数据
const tableData = ref([])
const total = ref(0)
const loading = ref(false)

// 弹窗相关
const dialogVisible = ref(false)
const dialogTitle = ref('新增库存信息')
const submitLoading = ref(false)
const formRef = ref(null)
const queryFormRef = ref(null)

// 表单数据
const formData = reactive({
  id: '',
  materialCode: '',
  materialName: '',
  specModel: '',
  sapCode: '',
  warehouseId: '',
  batchLevel1: '',
  batchLevel2: '',
  totalQty: 0,
  availableQty: 0,
  lockedQty: 0
})

// 表单校验规则
const formRules = {
  materialCode: [{ required: true, message: '请输入物料编码', trigger: 'blur' }],
  materialName: [{ required: true, message: '请输入物料名称', trigger: 'blur' }],
  warehouseId: [{ required: true, message: '请选择仓库', trigger: 'change' }]
}

// 二维码相关
const qrCodeVisible = ref(false)
const qrCodeRef = ref(null)
const currentRow = ref({})

// 获取列表数据
const getList = async () => {
  loading.value = true
  try {
    const res = await getInventoryInfoPage(queryParams)
    if (res.code === 200 || res.code === 0) {
      tableData.value = res.data.records || []
      total.value = res.data.total || 0
    }
  } catch (error) {
    console.error('获取库存信息列表失败:', error)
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
  queryParams.specModel = ''
  queryParams.sapCode = ''
  queryParams.warehouseId = ''
  queryParams.batchLevel1 = ''
  queryParams.batchLevel2 = ''
  getList()
}

// 新增
const handleAdd = () => {
  resetForm()
  dialogTitle.value = '新增库存信息'
  dialogVisible.value = true
}

// 导入
const handleImport = () => {
  ElMessage.info('导入功能开发中')
}

// 盘点
const handleInventory = (row) => {
  ElMessage.info(`盘点: ${row.materialCode}`)
}

// 二维码
const handleQrCode = (row) => {
  currentRow.value = row
  qrCodeVisible.value = true
}

// 编辑
const handleEdit = async (row) => {
  resetForm()
  dialogTitle.value = '编辑库存信息'
  try {
    const res = await getInventoryInfoDetail({ id: row.id })
    if (res.code === 200 || res.code === 0) {
      Object.assign(formData, res.data)
    }
  } catch (error) {
    console.error('获取详情失败:', error)
  }
  dialogVisible.value = true
}

// 删除
const handleDelete = (row) => {
  ElMessageBox.confirm('确定删除该条库存信息吗？', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning'
  }).then(async () => {
    try {
      const res = await deleteInventoryInfo({ id: row.id })
      if (res.code === 200 || res.code === 0) {
        ElMessage.success('删除成功')
        getList()
      }
    } catch (error) {
      console.error('删除失败:', error)
    }
  }).catch(() => {})
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return
  await formRef.value.validate(async (valid) => {
    if (valid) {
      submitLoading.value = true
      try {
        const res = await saveOrUpdateInventoryInfo(formData)
        if (res.code === 200 || res.code === 0) {
          ElMessage.success(formData.id ? '修改成功' : '新增成功')
          dialogVisible.value = false
          getList()
        }
      } catch (error) {
        console.error('保存失败:', error)
      } finally {
        submitLoading.value = false
      }
    }
  })
}

// 弹窗关闭
const handleDialogClose = () => {
  resetForm()
}

// 重置表单
const resetForm = () => {
  formData.id = ''
  formData.materialCode = ''
  formData.materialName = ''
  formData.specModel = ''
  formData.sapCode = ''
  formData.warehouseId = ''
  formData.batchLevel1 = ''
  formData.batchLevel2 = ''
  formData.totalQty = 0
  formData.availableQty = 0
  formData.lockedQty = 0
  if (formRef.value) {
    formRef.value.clearValidate()
  }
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
.inventory-info-container {
  padding: 20px;
  background: #fff;

  .page-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 20px;

    .page-title {
      font-size: 18px;
      font-weight: bold;
      color: #333;
      margin: 0;
    }

    .header-actions {
      display: flex;
      gap: 10px;
    }
  }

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

  .qr-code-wrapper {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding: 20px;

    .qr-code-content {
      width: 200px;
      height: 200px;
      display: flex;
      align-items: center;
      justify-content: center;
    }

    .qr-code-text {
      margin-top: 10px;
      color: #666;
      font-size: 14px;
    }
  }
}
</style>
