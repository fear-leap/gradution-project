<template>
  <div class="asset-detail-page">
    <el-card v-loading="loadingDetail">
      <template #header>
        <div class="card-header">
          <span>资产详情</span>
          <el-button @click="$router.back()">返回</el-button>
        </div>
      </template>
      <el-descriptions v-if="asset" :column="2" border>
        <el-descriptions-item label="资产名称">{{ asset.assetname }}</el-descriptions-item>
        <el-descriptions-item label="资产编码">{{ asset.assetcode }}</el-descriptions-item>
        <el-descriptions-item label="资产分类">{{ asset.categoryName }}</el-descriptions-item>
        <el-descriptions-item label="资产状态">
          <el-tag :type="ASSET_STATUS_MAP[asset.status]?.type">{{ ASSET_STATUS_MAP[asset.status]?.label }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ asset.departmentName }}</el-descriptions-item>
        <el-descriptions-item label="责任人">{{ asset.userName }}</el-descriptions-item>
        <el-descriptions-item label="购入日期">{{ asset.purchaseDate }}</el-descriptions-item>
        <el-descriptions-item label="资产原值">{{ asset.purchasePrice }}</el-descriptions-item>
        <el-descriptions-item label="存放位置">{{ asset.location }}</el-descriptions-item>
        <el-descriptions-item label="备注">{{ asset.remark }}</el-descriptions-item>
      </el-descriptions>
      <el-empty v-else-if="!loadingDetail" description="资产信息加载失败" />
    </el-card>

    <el-card v-if="canViewHistory" v-loading="loadingHistory" style="margin-top: 20px">
      <template #header>变更历史</template>
      <el-timeline v-if="history.length">
        <el-timeline-item
          v-for="item in history"
          :key="item.logid"
          :timestamp="formatTime(item.changeTime)"
          placement="top"
          type="primary"
        >
          <el-card shadow="never" style="padding: 0">
            <div class="history-item">
              <span class="history-field">{{ item.fieldName }}</span>
              <span class="history-arrow">：</span>
              <span class="history-old">{{ item.oldValue || '（空）' }}</span>
              <span class="history-arrow"> → </span>
              <span class="history-new">{{ item.newValue || '（空）' }}</span>
            </div>
            <div class="history-meta">
              <span>操作人：{{ item.operatorName }}</span>
              <span v-if="item.remark" style="margin-left: 16px">备注：{{ item.remark }}</span>
            </div>
          </el-card>
        </el-timeline-item>
      </el-timeline>
      <el-empty v-else-if="!loadingHistory" description="暂无变更历史" />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRoute } from 'vue-router'
import { getAssetDetail, getAssetHistory } from '../../api/asset'
import { ASSET_STATUS_MAP } from '../../utils/constants'
import { usePermission } from '../../composables/usePermission'
import type { Asset } from '../../types/index'

const route = useRoute()
const { hasRole } = usePermission()

const asset = ref<Asset | null>(null)
const history = ref<any[]>([])
const loadingDetail = ref(false)
const loadingHistory = ref(false)
const canViewHistory = hasRole('System_Admin', 'Asset_Manager', 'Dept_Manager')

function formatTime(val: any): string {
  if (!val) return ''
  const d = new Date(val)
  if (isNaN(d.getTime())) return String(val)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

onMounted(async () => {
  const id = Number(route.params.id)
  if (!id) return
  loadingDetail.value = true
  try { asset.value = await getAssetDetail(id) } finally { loadingDetail.value = false }
  if (canViewHistory) {
    loadingHistory.value = true
    try { history.value = await getAssetHistory(id) } finally { loadingHistory.value = false }
  }
})
</script>

<style scoped>
.asset-detail-page { padding: 20px; }
.card-header { display: flex; justify-content: space-between; align-items: center; }
.history-item { font-size: 14px; margin-bottom: 4px; }
.history-field { font-weight: 600; color: #303133; }
.history-old { color: #f56c6c; }
.history-new { color: #67c23a; font-weight: 600; }
.history-arrow { color: #909399; }
.history-meta { font-size: 12px; color: #909399; margin-top: 4px; }
</style>
