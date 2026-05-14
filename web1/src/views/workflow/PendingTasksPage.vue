<template>
  <div class="pending-tasks-page">
    <div class="page-header">
      <h2>待审批任务</h2>
      <el-button type="primary" plain @click="handleExport">导出 CSV</el-button>
    </div>

    <el-table v-loading="loading" :data="tasks" border stripe>
      <el-table-column label="申请类型" width="120">
        <template #default="{ row }">
          {{ getTypeLabel(row.recordType) }}
        </template>
      </el-table-column>
      <el-table-column label="资产名称" prop="assetName" />
      <el-table-column label="申请人" prop="applicantName" width="120" />
      <el-table-column label="申请时间" prop="createTime" width="180" />
      <el-table-column label="申请原因" prop="reason" show-overflow-tooltip />
      <el-table-column label="操作" width="100" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" size="small" @click="openApproval(row)">审批</el-button>
        </template>
      </el-table-column>
    </el-table>

    <ApprovalDialog
      v-model="approvalVisible"
      :task="selectedTask"
      @success="loadTasks"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { getPendingTasks } from '../../api/workflow'
import { exportCSV } from '../../utils/csv'
import ApprovalDialog from '../../components/workflow/ApprovalDialog.vue'

const loading = ref(false)
const tasks = ref<any[]>([])
const approvalVisible = ref(false)
const selectedTask = ref<any>(null)

// 后端 recordType 是中文（领用/归还/报修/报废）
const TYPE_LABEL: Record<string, string> = {
  '领用': '领用申请', '归还': '归还申请', '报修': '报修申请', '报废': '报废申请',
  BORROW: '领用申请', RETURN: '归还申请', REPAIR: '报修申请', SCRAP: '报废申请',
}
function getTypeLabel(t: string) { return TYPE_LABEL[t] ?? t ?? '-' }

async function loadTasks() {
  loading.value = true
  try { tasks.value = await getPendingTasks() }
  finally { loading.value = false }
}

function openApproval(task: any) {
  selectedTask.value = task
  approvalVisible.value = true
}

function handleExport() {
  exportCSV(
    [
      { label: '申请类型', key: 'typeLabel' },
      { label: '资产名称', key: 'assetName' },
      { label: '申请人', key: 'applicantName' },
      { label: '申请时间', key: 'createTime' },
      { label: '申请原因', key: 'reason' },
    ],
    tasks.value.map(t => ({ ...t, typeLabel: getTypeLabel(t.recordType) })),
    '待审批任务',
  )
}

onMounted(loadTasks)
</script>

<style scoped>
.pending-tasks-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-header h2 { margin: 0; }
</style>
