<template>
  <div class="diff-report-page">
    <div class="page-header">
      <h2>盘点差异报告</h2>
      <el-button plain @click="handleExport">导出 CSV</el-button>
    </div>

    <!-- 汇总卡片 -->
    <el-row :gutter="16" class="summary-row" v-loading="loading">
      <el-col :span="4">
        <el-card shadow="never">
          <el-statistic title="总盘点数" :value="summary.totalCount" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="never">
          <el-statistic title="正常数" :value="summary.normalCount" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="never">
          <el-statistic title="盘盈数" :value="summary.surplusCount" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="never">
          <el-statistic title="盘亏数" :value="summary.lossCount" />
        </el-card>
      </el-col>
      <el-col :span="4">
        <el-card shadow="never">
          <el-statistic title="状态差异数" :value="summary.statusDiffCount" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 差异明细表格 -->
    <el-table v-loading="loading" :data="details" border stripe class="detail-table">
      <el-table-column label="资产编码" prop="assetcode" width="140" />
      <el-table-column label="资产名称" prop="assetname" />
      <el-table-column label="账面状态" prop="bookStatus" width="110">
        <template #default="{ row }">
          <el-tag :type="ASSET_STATUS_MAP[row.bookStatus]?.type">
            {{ ASSET_STATUS_MAP[row.bookStatus]?.label ?? row.bookStatus }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="实际状态" prop="actualStatus" width="110">
        <template #default="{ row }">
          <el-tag :type="ASSET_STATUS_MAP[row.actualStatus]?.type">
            {{ ASSET_STATUS_MAP[row.actualStatus]?.label ?? row.actualStatus }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="差异类型" prop="diffType" width="120">
        <template #default="{ row }">
          <el-tag :type="DIFF_TAG_TYPE[row.diffType]">{{ DIFF_LABEL[row.diffType] }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="备注" prop="remark" show-overflow-tooltip />
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getDiffReport } from '../../api/inventory'
import { ASSET_STATUS_MAP } from '../../utils/constants'
import { exportCSV } from '../../utils/csv'
import type { DiffRecord } from '../../types/index'

const route = useRoute()
const loading = ref(false)

const summary = ref({
  totalCount: 0,
  normalCount: 0,
  surplusCount: 0,
  lossCount: 0,
  statusDiffCount: 0,
})
const details = ref<DiffRecord[]>([])

const DIFF_LABEL: Record<string, string> = {
  '正常': '正常',
  '盘盈': '盘盈',
  '盘亏': '盘亏',
  '状态异常': '状态差异',
  '部门不符': '部门不符',
  '查询失败': '查询失败',
  'SURPLUS': '盘盈',
  'LOSS': '盘亏',
  'STATUS_DIFF': '状态差异',
}

const DIFF_TAG_TYPE: Record<string, 'success' | 'danger' | 'warning' | 'info'> = {
  '正常': 'success',
  '盘盈': 'success',
  '盘亏': 'danger',
  '状态异常': 'warning',
  '部门不符': 'danger',
  '查询失败': 'info',
  'SURPLUS': 'success',
  'LOSS': 'danger',
  'STATUS_DIFF': 'warning',
}

async function loadReport() {
  const taskId = Number(route.params.taskId)
  if (!taskId) {
    console.error('任务ID无效:', route.params.taskId)
    return
  }
  
  console.log('=== 加载差异报告 ===')
  console.log('任务ID:', taskId)
  loading.value = true
  try {
    const data = await getDiffReport(taskId)
    console.log('完整响应:', JSON.stringify(data, null, 2))
    console.log('summary:', data.summary)
    console.log('details 数量:', data.details?.length || 0)
    if (data.details && data.details.length > 0) {
      console.log('第一条详情:', data.details[0])
    }
    
    summary.value = data.summary || {
      totalCount: 0,
      normalCount: 0,
      surplusCount: 0,
      lossCount: 0,
      statusDiffCount: 0
    }
    details.value = data.details || []
    
    console.log('设置后的 summary:', summary.value)
    console.log('设置后的 details 数量:', details.value.length)
  } catch (error) {
    console.error('加载差异报告失败:', error)
    console.error('错误详情:', JSON.stringify(error, null, 2))
  } finally {
    loading.value = false
    console.log('=== 加载完成 ===')
  }
}

function handleExport() {
  exportCSV(
    [
      { label: '资产编码', key: 'assetcode' },
      { label: '资产名称', key: 'assetname' },
      { label: '账面状态', key: 'bookStatusLabel' },
      { label: '实际状态', key: 'actualStatusLabel' },
      { label: '差异类型', key: 'diffTypeLabel' },
    ],
    details.value.map(d => ({
      ...d,
      bookStatusLabel: ASSET_STATUS_MAP[d.bookStatus]?.label ?? d.bookStatus,
      actualStatusLabel: ASSET_STATUS_MAP[d.actualStatus]?.label ?? d.actualStatus,
      diffTypeLabel: DIFF_LABEL[d.diffType] ?? d.diffType,
    })),
    '盘点差异报告',
  )
}

onMounted(loadReport)
</script>

<style scoped>
.diff-report-page {
  padding: 20px;
}
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.page-header h2 {
  margin: 0;
}
.summary-row {
  margin-bottom: 20px;
}
.detail-table {
  margin-top: 8px;
}
</style>
