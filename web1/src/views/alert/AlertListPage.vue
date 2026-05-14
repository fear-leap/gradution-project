<template>
  <div class="alert-list-page">
    <div class="page-header">
      <div class="filter-bar">
        <el-select v-model="filterIsRead" placeholder="全部状态" clearable style="width: 140px" @change="handleSearch">
          <el-option label="全部" value="" />
          <el-option label="未读" :value="0" />
          <el-option label="已读" :value="1" />
        </el-select>
        <el-input
          v-model="filterAlertType"
          placeholder="预警类型"
          clearable
          style="width: 180px"
          @keyup.enter="handleSearch"
          @clear="handleSearch"
        />
        <el-button type="primary" @click="handleSearch">搜索</el-button>
      </div>
      <div class="header-actions">
        <el-button type="warning" @click="handleBatchMarkRead">全部标记已读</el-button>
        <el-button plain @click="handleExport">导出 CSV</el-button>
      </div>
    </div>

    <el-table
      v-loading="loading"
      :data="alerts"
      border
      stripe
      :row-class-name="getRowClassName"
      @row-click="handleRowClick"
    >
      <el-table-column label="预警类型" prop="alertType" width="150" />
      <el-table-column label="预警内容" prop="alertContent" min-width="200" show-overflow-tooltip />
      <el-table-column label="预警级别" prop="alertLevel" width="100">
        <template #default="{ row }">
          <el-tag :type="LEVEL_TAG_TYPE[row.alertLevel]">{{ row.alertLevel }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="发送时间" prop="alertTime" width="180" />
      <el-table-column label="是否已读" prop="isRead" width="100">
        <template #default="{ row }">
          {{ row.isRead === 1 ? '已读' : '未读' }}
        </template>
      </el-table-column>
    </el-table>

    <div class="pagination-bar">
      <el-pagination
        :current-page="pageNum"
        :page-size="pageSize"
        :page-sizes="[10, 20, 50]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handlePageChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { getAlerts, markRead, batchMarkRead } from '../../api/alert'
import { exportCSV } from '../../utils/csv'
import type { Alert } from '../../types/index'

const loading = ref(false)
const alerts = ref<Alert[]>([])
const total = ref(0)
const pageNum = ref(1)
const pageSize = ref(10)
const filterIsRead = ref<0 | 1 | ''>('')
const filterAlertType = ref('')

const LEVEL_TAG_TYPE: Record<string, 'success' | 'warning' | 'danger'> = {
  低: 'success',
  中: 'warning',
  高: 'danger',
}

function getRowClassName({ row }: { row: any }) {
  return row.isRead === 0 ? 'unread-row' : ''
}

async function loadAlerts() {
  loading.value = true
  try {
    const params: any = { pageNum: pageNum.value, pageSize: pageSize.value }
    if (filterIsRead.value !== '') params.isRead = filterIsRead.value
    if (filterAlertType.value) params.alertType = filterAlertType.value
    const result = await getAlerts(params)
    alerts.value = result.list
    total.value = result.total
  } finally {
    loading.value = false
  }
}

function handleSearch() {
  pageNum.value = 1
  loadAlerts()
}

function handlePageChange(page: number) {
  pageNum.value = page
  loadAlerts()
}

function handleSizeChange(size: number) {
  pageSize.value = size
  pageNum.value = 1
  loadAlerts()
}

async function handleRowClick(row: any) {
  if (row.isRead !== 0) return
  try {
    await markRead(row.alertid)
    loadAlerts()
  } catch { /* handled by interceptor */ }
}

async function handleBatchMarkRead() {
  const unreadIds = alerts.value.filter((a: any) => a.isRead === 0).map((a: any) => a.alertid)
  if (unreadIds.length === 0) { ElMessage.info('没有未读预警'); return }
  try {
    await batchMarkRead(unreadIds)
    ElMessage.success('已全部标记为已读')
    loadAlerts()
  } catch { /* handled by interceptor */ }
}

function handleExport() {
  exportCSV(
    [
      { label: '预警类型', key: 'alertType' },
      { label: '预警内容', key: 'alertContent' },
      { label: '预警级别', key: 'alertLevel' },
      { label: '发送时间', key: 'alertTime' },
      { label: '是否已读', key: 'isReadLabel' },
    ],
    alerts.value.map((a: any) => ({ ...a, isReadLabel: a.isRead === 1 ? '已读' : '未读' })),
    '预警列表',
  )
}

onMounted(loadAlerts)
</script>

<style scoped>
.alert-list-page {
  padding: 20px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.filter-bar {
  display: flex;
  gap: 12px;
  align-items: center;
}
.header-actions {
  display: flex;
  gap: 8px;
}
.pagination-bar {
  margin-top: 16px;
  display: flex;
  justify-content: flex-end;
}
</style>

<style>
.el-table .unread-row {
  background-color: #fef9e7;
  cursor: pointer;
}
.el-table .unread-row:hover > td {
  background-color: #fdebd0 !important;
}
</style>
