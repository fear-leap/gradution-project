<template>
  <div class="asset-list-page">
    <!-- 搜索表单 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="资产名称">
          <el-input v-model="searchForm.assetname" placeholder="请输入资产名称" clearable />
        </el-form-item>
        <el-form-item label="资产编码">
          <el-input v-model="searchForm.assetcode" placeholder="请输入资产编码" clearable />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="searchForm.status" placeholder="全部" clearable style="width: 140px">
            <el-option label="全部" value="" />
            <el-option label="闲置" value="闲置" />
            <el-option label="在用" value="在用" />
            <el-option label="维修中" value="维修中" />
            <el-option label="报废" value="报废" />
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门">
          <el-input v-model="searchForm.departmentName" placeholder="请输入部门名称" clearable />
        </el-form-item>
        <el-form-item label="资产分类">
          <el-input v-model="searchForm.categoryName" placeholder="请输入分类名称" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
        <!-- 新增按钮（System_Admin / Asset_Manager 可见） -->
        <el-form-item v-if="hasRole('System_Admin', 'Asset_Manager')" style="margin-left: auto">
          <el-button type="success" @click="showAssetForm = true">新增资产</el-button>
        </el-form-item>
        <!-- 导出 CSV 按钮 -->
        <el-form-item>
          <el-button @click="handleExportCSV">导出 CSV</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table
        v-loading="loading"
        :data="tableData"
        border
        stripe
        style="width: 100%"
      >
        <el-table-column prop="assetname" label="资产名称" min-width="140" />
        <el-table-column prop="assetcode" label="资产编码" min-width="130" />
        <el-table-column prop="categoryName" label="资产分类" min-width="120" />
        <el-table-column prop="departmentName" label="所属部门" min-width="120" />
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">
              {{ getStatusLabel(row.status) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="purchaseDate" label="购入日期" width="120" />
        <el-table-column prop="originalValue" label="资产原值" width="120">
          <template #default="{ row }">
            {{ row.originalValue != null ? `¥${row.originalValue.toLocaleString()}` : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right">
          <template #default="{ row }">
            <!-- 详情（所有角色可见） -->
            <el-button size="small" @click="handleDetail(row)">详情</el-button>
            <!-- 二维码（所有角色可见） -->
            <el-button size="small" @click="handleQRCode(row)">二维码</el-button>
            <!-- 发起申请（System_Admin / Asset_Manager 可见，维修中/已报废不显示） -->
            <el-button
              v-if="hasRole('System_Admin', 'Asset_Manager') && !['维修中', 'REPAIRING', '报废', '已报废', 'SCRAPPED'].includes(row.status)"
              size="small"
              type="warning"
              @click="handleStatusChange(row)"
            >
              发起申请
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          :current-page="pagination.pageNum"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 新增资产弹窗 -->
    <AssetForm
      v-if="showAssetForm"
      v-model="showAssetForm"
      @success="loadData"
    />

    <!-- 二维码弹窗 -->
    <QRCodeDialog
      v-if="showQRCode"
      v-model="showQRCode"
      :asset-code="selectedAsset?.assetcode"
      :asset-name="selectedAsset?.assetname"
    />

    <!-- 发起申请弹窗 -->
    <StatusChangeDialog
      v-if="showStatusChange"
      v-model="showStatusChange"
      :asset="selectedAsset"
      @success="loadData"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getAssetList } from '../../api/asset'
import { usePermission } from '../../composables/usePermission'
import { ASSET_STATUS_MAP } from '../../utils/constants'
import { exportCSV } from '../../utils/csv'
import type { Asset, AssetStatus } from '../../types/index'
import AssetForm from '../../components/asset/AssetForm.vue'
import QRCodeDialog from '../../components/asset/QRCodeDialog.vue'
import StatusChangeDialog from '../../components/asset/StatusChangeDialog.vue'

const router = useRouter()
const { hasRole } = usePermission()

function getStatusType(status: string) {
  return (ASSET_STATUS_MAP as any)[status]?.type ?? 'info'
}

function getStatusLabel(status: string) {
  return (ASSET_STATUS_MAP as any)[status]?.label ?? status
}

// 搜索表单（categoryName 为文本输入，不传 categoryid）
const searchForm = reactive({
  assetname: '',
  assetcode: '',
  status: '' as AssetStatus | '',
  departmentName: '',
  categoryName: '',
})

// 分页状态
const pagination = reactive({
  pageNum: 1,
  pageSize: 10,
  total: 0,
})

const loading = ref(false)
const tableData = ref<Asset[]>([])

// 弹窗控制
const showAssetForm = ref(false)
const showQRCode = ref(false)
const showStatusChange = ref(false)
const selectedAsset = ref<Asset | null>(null)

async function loadData() {
  loading.value = true
  try {
    const result = await getAssetList({
      assetname: searchForm.assetname || undefined,
      assetcode: searchForm.assetcode || undefined,
      status: searchForm.status || undefined,
      departmentName: searchForm.departmentName || undefined,
      categoryName: searchForm.categoryName || undefined,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
    })
    tableData.value = result.list
    pagination.total = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pagination.pageNum = 1
  loadData()
}

function handleReset() {
  searchForm.assetname = ''
  searchForm.assetcode = ''
  searchForm.status = ''
  searchForm.departmentName = ''
  searchForm.categoryName = ''
  pagination.pageNum = 1
  loadData()
}

function handlePageChange(page: number) {
  pagination.pageNum = page
  loadData()
}

function handleSizeChange(size: number) {
  pagination.pageSize = size
  pagination.pageNum = 1
  loadData()
}

function handleDetail(row: Asset) {
  router.push('/asset/detail/' + row.assetid)
}

function handleQRCode(row: Asset) {
  selectedAsset.value = row
  showQRCode.value = true
}

function handleStatusChange(row: Asset) {
  selectedAsset.value = row
  showStatusChange.value = true
}

function handleExportCSV() {
  const columns = [
    { label: '资产名称', key: 'assetname' },
    { label: '资产编码', key: 'assetcode' },
    { label: '资产分类', key: 'categoryName' },
    { label: '所属部门', key: 'departmentName' },
    { label: '状态', key: 'status' },
    { label: '购入日期', key: 'purchaseDate' },
    { label: '资产原值', key: 'originalValue' },
  ]
  exportCSV(columns, tableData.value, '资产列表')
}

onMounted(() => {
  loadData()
})
</script>

<style scoped>
.asset-list-page {
  padding: 16px;
}

.search-card {
  margin-bottom: 16px;
}

.table-card {
  overflow: hidden;
}

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}
</style>
