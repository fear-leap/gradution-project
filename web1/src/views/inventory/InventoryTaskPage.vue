<template>
  <div class="inventory-task-page">
    <div class="page-header">
      <div class="filter-bar">
        <el-select v-model="statusFilter" placeholder="全部状态" clearable style="width: 160px" @change="loadTasks">
          <el-option label="全部" value="" />
          <el-option label="未开始" value="NOT_STARTED" />
          <el-option label="进行中" value="IN_PROGRESS" />
          <el-option label="已完成" value="COMPLETED" />
        </el-select>
      </div>
      <div class="header-actions">
        <el-button v-if="hasRole('System_Admin', 'Asset_Manager')" type="primary" @click="openCreate">
          创建盘点任务
        </el-button>
        <el-button plain @click="handleExport">导出 CSV</el-button>
      </div>
    </div>

    <el-table v-loading="loading" :data="tasks" border stripe>
      <el-table-column label="任务名称" prop="taskName" />
      <el-table-column label="负责人" prop="responsibleName" width="120" />
      <el-table-column label="计划开始时间" prop="planStartTime" width="160" />
      <el-table-column label="计划结束时间" prop="planEndTime" width="160" />
      <el-table-column label="状态" prop="taskStatus" width="110">
        <template #default="{ row }">
          <el-tag :type="STATUS_TAG_TYPE[row.taskStatus]">{{ STATUS_LABEL[row.taskStatus] ?? row.taskStatus }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right">
        <template #default="{ row }">
          <el-button
            v-if="row.taskStatus === 'NOT_STARTED' && hasRole('System_Admin', 'Asset_Manager')"
            type="success" size="small"
            @click="handleUpdateStatus(row, 'IN_PROGRESS')"
          >开始盘点</el-button>
          <el-button
            v-if="row.taskStatus === 'IN_PROGRESS' && hasRole('System_Admin', 'Asset_Manager')"
            type="warning" size="small"
            @click="handleUpdateStatus(row, 'COMPLETED')"
          >完成盘点</el-button>
          <el-button type="primary" size="small" @click="viewReport(row)">查看报告</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 创建盘点任务弹窗 -->
    <el-dialog v-model="createDialogVisible" title="创建盘点任务" width="500px" @close="resetForm">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="任务名称" prop="taskName">
          <el-input v-model="form.taskName" placeholder="请输入任务名称" />
        </el-form-item>
        <el-form-item label="负责人" prop="responsibleId">
          <el-select v-model="form.responsibleId" placeholder="请选择负责人" style="width: 100%" filterable>
            <el-option
              v-for="u in userList"
              :key="u.userid"
              :label="`${u.realname}（${u.username}）`"
              :value="u.userid"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="目标部门" prop="targetDepartment">
          <el-select v-model="form.targetDepartment" placeholder="请选择目标部门" style="width: 100%" filterable>
            <el-option
              v-for="dept in departmentList"
              :key="dept"
              :label="dept"
              :value="dept"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="目标区域" prop="targetArea">
          <el-input v-model="form.targetArea" placeholder="请输入目标区域（选填）" />
        </el-form-item>
        <el-form-item label="计划开始时间" prop="planStartTime">
          <el-date-picker v-model="form.planStartTime" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" placeholder="选择开始时间" style="width: 100%" />
        </el-form-item>
        <el-form-item label="计划结束时间" prop="planEndTime">
          <el-date-picker v-model="form.planEndTime" type="datetime" value-format="YYYY-MM-DDTHH:mm:ss" placeholder="选择结束时间" style="width: 100%" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="createDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleCreate">提交</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, onActivated } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getTasks, createTask, updateTaskStatus } from '../../api/inventory'
import { getUserList, getDepartments } from '../../api/user'
import { usePermission } from '../../composables/usePermission'
import { exportCSV } from '../../utils/csv'

const router = useRouter()
const { hasRole } = usePermission()

const loading = ref(false)
const tasks = ref<any[]>([])
const userList = ref<any[]>([])
const departmentList = ref<string[]>([])
const statusFilter = ref('')
const createDialogVisible = ref(false)
const submitting = ref(false)
const formRef = ref<FormInstance>()

const STATUS_LABEL: Record<string, string> = {
  NOT_STARTED: '未开始', IN_PROGRESS: '进行中', COMPLETED: '已完成',
}
const STATUS_TAG_TYPE: Record<string, 'info' | 'warning' | 'success'> = {
  NOT_STARTED: 'info', IN_PROGRESS: 'warning', COMPLETED: 'success',
}

const form = ref({
  taskName: '',
  responsibleId: null as number | null,
  targetDepartment: '',
  targetArea: '',
  planStartTime: '',
  planEndTime: '',
})

const rules: FormRules = {
  taskName: [{ required: true, message: '请输入任务名称', trigger: 'blur' }],
  responsibleId: [{ required: true, message: '请选择负责人', trigger: 'change' }],
  targetDepartment: [{ required: true, message: '请选择目标部门', trigger: 'change' }],
  planStartTime: [{ required: true, message: '请选择计划开始时间', trigger: 'change' }],
  planEndTime: [{ required: true, message: '请选择计划结束时间', trigger: 'change' }],
}

async function loadTasks() {
  loading.value = true
  try {
    const params = statusFilter.value ? { taskStatus: statusFilter.value } : undefined
    tasks.value = await getTasks(params)
  } finally {
    loading.value = false
  }
}

async function openCreate() {
  // 加载用户列表和部门列表
  if (userList.value.length === 0) {
    try { userList.value = await getUserList() } catch { userList.value = [] }
  }
  if (departmentList.value.length === 0) {
    try { departmentList.value = await getDepartments() } catch { departmentList.value = [] }
  }
  createDialogVisible.value = true
}

function viewReport(row: any) {
  router.push('/inventory/diff-report/' + row.taskid)
}

async function handleCreate() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    // 找到选中用户的姓名，一并提交
    const selectedUser = userList.value.find(u => u.userid === form.value.responsibleId)
    const payload = {
      ...form.value,
      responsibleName: selectedUser?.realname ?? '',
    }
    await createTask(payload as any)
    ElMessage.success('创建成功')
    createDialogVisible.value = false
    loadTasks()
  } finally {
    submitting.value = false
  }
}

async function handleUpdateStatus(row: any, status: string) {
  const label = status === 'IN_PROGRESS' ? '开始盘点' : '完成盘点'
  try {
    await updateTaskStatus(row.taskid, status)
    ElMessage.success(`${label}成功`)
    loadTasks()
  } catch { /* handled by interceptor */ }
}

function resetForm() {
  formRef.value?.resetFields()
  form.value = { taskName: '', responsibleId: null, targetDepartment: '', targetArea: '', planStartTime: '', planEndTime: '' }
}

function handleExport() {
  exportCSV(
    [
      { label: '任务名称', key: 'taskName' },
      { label: '负责人', key: 'responsibleName' },
      { label: '计划开始时间', key: 'planStartTime' },
      { label: '计划结束时间', key: 'planEndTime' },
      { label: '状态', key: 'statusLabel' },
    ],
    tasks.value.map(t => ({ ...t, statusLabel: STATUS_LABEL[t.taskStatus] ?? t.taskStatus })),
    '盘点任务列表',
  )
}

onMounted(loadTasks)

// 当从其他页面返回时，重新加载数据（例如小程序完成盘点后）
onActivated(() => {
  console.log('盘点任务页面被激活，重新加载数据')
  loadTasks()
})

// 页面重新可见时（如从其他标签页切回）自动刷新
function handleVisibilityChange() {
  if (document.visibilityState === 'visible') {
    loadTasks()
  }
}

// 轮询：每 30 秒自动刷新一次
let pollTimer: ReturnType<typeof setInterval> | null = null

onMounted(() => {
  document.addEventListener('visibilitychange', handleVisibilityChange)
  pollTimer = setInterval(loadTasks, 30000)
})

onUnmounted(() => {
  document.removeEventListener('visibilitychange', handleVisibilityChange)
  if (pollTimer) clearInterval(pollTimer)
})
</script>

<style scoped>
.inventory-task-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.filter-bar { display: flex; gap: 12px; }
.header-actions { display: flex; gap: 8px; }
</style>
