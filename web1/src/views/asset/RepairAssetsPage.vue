<template>
  <div class="repair-assets-page">
    <!-- 页头 -->
    <div class="page-header">
      <div class="header-left">
        <h2>维修管理</h2>
        <el-tag type="warning" style="margin-left: 12px">维修中 {{ total }} 件</el-tag>
      </div>
      <el-button @click="loadData">刷新</el-button>
    </div>

    <!-- 搜索栏 -->
    <el-card class="search-card">
      <el-form :model="searchForm" inline>
        <el-form-item label="资产名称">
          <el-input v-model="searchForm.assetname" placeholder="请输入资产名称" clearable style="width: 180px" />
        </el-form-item>
        <el-form-item label="资产编码">
          <el-input v-model="searchForm.assetcode" placeholder="请输入资产编码" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item label="所属部门">
          <el-input v-model="searchForm.departmentName" placeholder="请输入部门名称" clearable style="width: 160px" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <!-- 数据表格 -->
    <el-card class="table-card">
      <el-table v-loading="loading" :data="tableData" border stripe style="width: 100%">
        <el-table-column prop="assetname" label="资产名称" min-width="150" />
        <el-table-column prop="assetcode" label="资产编码" width="150" />
        <el-table-column prop="categoryName" label="资产分类" width="130" />
        <el-table-column prop="departmentName" label="所属部门" width="140">
          <template #default="{ row }">{{ row.departmentName || '-' }}</template>
        </el-table-column>
        <el-table-column prop="location" label="当前位置" width="160">
          <template #default="{ row }">{{ row.location || '-' }}</template>
        </el-table-column>
        <el-table-column label="资产状态" width="100">
          <template #default>
            <el-tag type="warning">维修中</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="lastUseTime" label="报修时间" width="170">
          <template #default="{ row }">{{ formatTime(row.lastUseTime) }}</template>
        </el-table-column>
        <el-table-column label="操作" width="200" fixed="right">
          <template #default="{ row }">
            <el-button size="small" @click="handleDetail(row)">详情</el-button>
            <el-button size="small" type="primary" @click="openResultDialog(row)">
              登记结果
            </el-button>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          :current-page="pagination.pageNum"
          :page-size="pagination.pageSize"
          :total="total"
          :page-sizes="[10, 20, 50]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handlePageChange"
        />
      </div>
    </el-card>

    <!-- 维修结果弹窗 -->
    <el-dialog
      v-model="resultDialogVisible"
      title="登记维修结果"
      width="500px"
      @closed="onDialogClosed"
    >
      <!-- 资产信息 -->
      <div v-if="selectedAsset" class="asset-info-block">
        <el-descriptions :column="2" border size="small">
          <el-descriptions-item label="资产名称">{{ selectedAsset.assetname }}</el-descriptions-item>
          <el-descriptions-item label="资产编码">{{ selectedAsset.assetcode }}</el-descriptions-item>
          <el-descriptions-item label="资产分类">{{ selectedAsset.categoryName || '-' }}</el-descriptions-item>
          <el-descriptions-item label="当前位置">{{ selectedAsset.location || '-' }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 维修结果选择 -->
      <div class="result-selector">
        <div class="result-label">维修结果 <span class="required">*</span></div>
        <div class="result-options">
          <div
            :class="['result-option', { active: resultForm.result === 'complete' }]"
            @click="resultForm.result = 'complete'"
          >
            <el-icon class="option-icon" color="#67c23a"><CircleCheck /></el-icon>
            <div class="option-content">
              <div class="option-title">维修成功</div>
              <div class="option-desc">资产状态变更为「闲置」，存放至闲置资产存放点</div>
            </div>
          </div>
          <div
            :class="['result-option', { active: resultForm.result === 'scrap' }]"
            @click="resultForm.result = 'scrap'"
          >
            <el-icon class="option-icon" color="#f56c6c"><CircleClose /></el-icon>
            <div class="option-content">
              <div class="option-title">维修失败（报废）</div>
              <div class="option-desc">资产无法修复，状态变更为「已报废」</div>
            </div>
          </div>
        </div>
      </div>

      <!-- 结果说明提示 -->
      <el-alert
        v-if="resultForm.result === 'complete'"
        type="success"
        :closable="false"
        style="margin-bottom: 12px"
        description="确认后，资产状态将变更为「闲置」，存放位置更新为「闲置资产存放点」，可重新发起领用申请。"
      />
      <el-alert
        v-else-if="resultForm.result === 'scrap'"
        type="error"
        :closable="false"
        style="margin-bottom: 12px"
        description="确认后，资产状态将变更为「已报废」，此操作不可撤销，请谨慎操作。"
      />

      <!-- 备注 -->
      <el-form :model="resultForm" label-width="80px">
        <el-form-item label="维修说明">
          <el-input
            v-model="resultForm.remark"
            type="textarea"
            :rows="3"
            :placeholder="resultForm.result === 'scrap' ? '请填写维修失败原因（建议填写）' : '请输入维修说明（可选）'"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="resultDialogVisible = false">取消</el-button>
        <el-button
          :type="resultForm.result === 'scrap' ? 'danger' : 'success'"
          :loading="submitting"
          :disabled="!resultForm.result"
          @click="handleSubmitResult"
        >
          {{ resultForm.result === 'scrap' ? '确认报废' : '确认完成' }}
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { CircleCheck, CircleClose } from '@element-plus/icons-vue'
import { getAssetList, repairResult } from '../../api/asset'
import type { Asset } from '../../types/index'

const router = useRouter()

// 搜索表单
const searchForm = reactive({
  assetname: '',
  assetcode: '',
  departmentName: '',
})

// 分页
const pagination = reactive({ pageNum: 1, pageSize: 10 })
const total = ref(0)
const loading = ref(false)
const tableData = ref<Asset[]>([])

// 弹窗
const resultDialogVisible = ref(false)
const selectedAsset = ref<Asset | null>(null)
const submitting = ref(false)
const resultForm = reactive<{ result: 'complete' | 'scrap' | ''; remark: string }>({
  result: 'complete',
  remark: '',
})

async function loadData() {
  loading.value = true
  try {
    const res = await getAssetList({
      assetname: searchForm.assetname || undefined,
      assetcode: searchForm.assetcode || undefined,
      departmentName: searchForm.departmentName || undefined,
      status: '维修中' as any,
      pageNum: pagination.pageNum,
      pageSize: pagination.pageSize,
    })
    tableData.value = res.list
    total.value = res.total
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
  searchForm.departmentName = ''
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

function openResultDialog(row: Asset) {
  selectedAsset.value = row
  resultForm.result = 'complete'
  resultForm.remark = ''
  resultDialogVisible.value = true
}

function onDialogClosed() {
  selectedAsset.value = null
  resultForm.result = 'complete'
  resultForm.remark = ''
}

async function handleSubmitResult() {
  if (!selectedAsset.value || !resultForm.result) return

  // 报废操作需要二次确认
  if (resultForm.result === 'scrap') {
    try {
      await ElMessageBox.confirm(
        `确认将「${selectedAsset.value.assetname}」标记为维修失败并报废？此操作不可撤销。`,
        '确认报废',
        { confirmButtonText: '确认报废', cancelButtonText: '取消', type: 'warning', confirmButtonClass: 'el-button--danger' }
      )
    } catch {
      return // 用户取消
    }
  }

  submitting.value = true
  try {
    await repairResult({
      assetId: selectedAsset.value.assetid,
      result: resultForm.result,
      remark: resultForm.remark || undefined,
    })
    ElMessage.success(
      resultForm.result === 'complete'
        ? '维修完成，资产已变更为闲置状态'
        : '已登记维修失败，资产已变更为报废状态'
    )
    resultDialogVisible.value = false
    loadData()
  } finally {
    submitting.value = false
  }
}

function formatTime(val: any): string {
  if (!val) return '-'
  const d = new Date(val)
  if (isNaN(d.getTime())) return String(val)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`
}

onMounted(loadData)
</script>

<style scoped>
.repair-assets-page { padding: 16px; }

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}
.header-left { display: flex; align-items: center; }
.header-left h2 { margin: 0; }

.search-card { margin-bottom: 16px; }
.table-card { overflow: hidden; }

.pagination-wrapper {
  display: flex;
  justify-content: flex-end;
  margin-top: 16px;
}

/* 资产信息块 */
.asset-info-block { margin-bottom: 16px; }

/* 维修结果选择 */
.result-selector { margin-bottom: 16px; }

.result-label {
  font-size: 14px;
  color: #606266;
  margin-bottom: 10px;
  font-weight: 500;
}
.required { color: #f56c6c; margin-left: 2px; }

.result-options {
  display: flex;
  gap: 12px;
}

.result-option {
  flex: 1;
  display: flex;
  align-items: flex-start;
  gap: 10px;
  padding: 14px;
  border: 2px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.result-option:hover {
  border-color: #409eff;
  background: #f0f7ff;
}

.result-option.active {
  border-color: #409eff;
  background: #ecf5ff;
  box-shadow: 0 0 0 1px #409eff inset;
}

.result-option.active:has(.option-icon [color="#f56c6c"]) {
  border-color: #f56c6c;
  background: #fef0f0;
  box-shadow: 0 0 0 1px #f56c6c inset;
}

.option-icon {
  font-size: 22px;
  margin-top: 1px;
  flex-shrink: 0;
}

.option-content { flex: 1; }

.option-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 4px;
}

.option-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}
</style>
