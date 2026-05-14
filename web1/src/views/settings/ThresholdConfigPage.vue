<template>
  <div class="threshold-config-page">
    <el-table v-loading="loading" :data="categories" border stripe>
      <el-table-column label="分类名称" prop="categoryName" width="200" />
      <el-table-column label="闲置率预警阈值" min-width="300">
        <template #default="{ row }">
          <div class="slider-cell">
            <el-slider
              v-model="row.threshold"
              :min="0"
              :max="100"
              :step="1"
              style="flex: 1"
            />
            <span class="threshold-value">{{ row.threshold }}%</span>
          </div>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button
            type="primary"
            link
            :loading="savingId === row.categoryId"
            @click="handleSave(row)"
          >
            保存
          </el-button>
        </template>
      </el-table-column>
    </el-table>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { saveThreshold } from '../../api/alert'
import { getCategories } from '../../api/asset'
import type { ThresholdConfig } from '../../types/index'

const loading = ref(false)
const savingId = ref<number | null>(null)
const categories = ref<ThresholdConfig[]>([])

async function loadCategories() {
  loading.value = true
  try {
    const data = await getCategories()
    // 后端返回 categoryid（小写）和 idleRateThreshold（小数，如 0.20）
    // 转换为页面所需格式：categoryId（大写I）和 threshold（整数百分比）
    categories.value = data.map(c => ({
      categoryId: (c as any).categoryid,
      categoryName: c.categoryName,
      // idleRateThreshold 是小数（0.20），转换为整数百分比（20）
      threshold: Math.round(((c as any).idleRateThreshold ?? 0) * 100),
    }))
  } catch {
    ElMessage.error('加载分类数据失败')
  } finally {
    loading.value = false
  }
}

async function handleSave(row: ThresholdConfig) {
  savingId.value = row.categoryId
  try {
    await saveThreshold({ categoryId: row.categoryId, threshold: row.threshold })
    ElMessage.success('保存成功')
  } finally {
    savingId.value = null
  }
}

onMounted(loadCategories)
</script>

<style scoped>
.threshold-config-page {
  padding: 20px;
}
.slider-cell {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 0 8px;
}
.threshold-value {
  width: 48px;
  text-align: right;
  font-weight: 600;
  color: #409eff;
  flex-shrink: 0;
}
</style>
