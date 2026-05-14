<template>
  <div class="my-assets-page">
    <div class="page-header">
      <h2>我的资产</h2>
      <span class="asset-count">共 {{ assets.length }} 件</span>
    </div>
    <el-table
      v-loading="loading"
      :data="assets"
      border
      stripe
      row-class-name="clickable-row"
      @row-click="goToDetail"
    >
      <el-table-column label="资产名称" prop="assetname" min-width="160">
        <template #default="{ row }">
          <el-link type="primary" :underline="false" @click.stop="goToDetail(row)">
            {{ row.assetname }}
          </el-link>
        </template>
      </el-table-column>
      <el-table-column label="资产编码" prop="assetcode" width="150" />
      <el-table-column label="资产分类" prop="categoryName" width="130" />
      <el-table-column label="存放位置" prop="location" width="150" show-overflow-tooltip>
        <template #default="{ row }">{{ row.location || '-' }}</template>
      </el-table-column>
      <el-table-column label="资产状态" prop="status" width="140">
        <template #default="{ row }">
          <el-tag :type="ASSET_STATUS_MAP[row.status]?.type">
            {{ ASSET_STATUS_MAP[row.status]?.label ?? row.status }}
          </el-tag>
          <el-tag v-if="row.pendingApproval" type="warning" style="margin-left: 6px">
            {{ row.pendingApproval }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column label="购置日期" prop="purchaseDate" width="130" />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link size="small" @click.stop="goToDetail(row)">
            查看详情
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { getMyAssets } from '../../api/asset'
import { ASSET_STATUS_MAP } from '../../utils/constants'
import type { Asset } from '../../types/index'

const router = useRouter()
const loading = ref(false)
const assets = ref<Asset[]>([])

function goToDetail(row: Asset) {
  router.push(`/asset/detail/${row.assetid}`)
}

onMounted(async () => {
  loading.value = true
  try { assets.value = await getMyAssets() }
  finally { loading.value = false }
})
</script>

<style scoped>
.my-assets-page { padding: 20px; }
.page-header {
  display: flex;
  align-items: baseline;
  gap: 12px;
  margin-bottom: 16px;
}
.page-header h2 { margin: 0; }
.asset-count {
  font-size: 14px;
  color: #909399;
}
:deep(.clickable-row) {
  cursor: pointer;
}
:deep(.clickable-row:hover td) {
  background-color: #ecf5ff !important;
}
</style>
