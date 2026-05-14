<template>
  <div class="my-applications-page">
    <div class="page-header">
      <h2>我的申请</h2>
      <div class="header-actions">
        <!-- 新增申请按钮 -->
        <el-dropdown @command="openApply">
          <el-button type="primary">
            新增申请 <el-icon class="el-icon--right"><ArrowDown /></el-icon>
          </el-button>
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="BORROW">领用申请</el-dropdown-item>
              <el-dropdown-item command="RETURN">归还申请</el-dropdown-item>
              <el-dropdown-item command="REPAIR">报修申请</el-dropdown-item>
              <el-dropdown-item v-if="!isEmployee" command="SCRAP">报废申请</el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
        <el-button plain @click="handleExport">导出 CSV</el-button>
      </div>
    </div>

    <el-table
      v-loading="loading"
      :data="processes"
      border
      stripe
      row-key="recordId"
      @row-click="handleRowClick"
    >
      <el-table-column label="申请类型" width="120">
        <template #default="{ row }">
          {{ getTypeLabel(row.applicationType) }}
        </template>
      </el-table-column>
      <el-table-column label="资产名称" prop="assetName" />
      <el-table-column label="申请时间" prop="applyTime" width="180" />
      <el-table-column label="状态" width="110">
        <template #default="{ row }">
          <el-tag :type="getStatusType(row.status)">{{ getStatusLabel(row.status) }}</el-tag>
        </template>
      </el-table-column>
      <!-- 审批进度列：仅对 PENDING 状态显示 -->
      <el-table-column label="审批进度" width="220">
        <template #default="{ row }">
          <template v-if="row.status === 'PENDING'">
            <div class="progress-cell">
              <el-icon color="#fa8c16"><Clock /></el-icon>
              <span class="progress-node">{{ getProgressNode(row) }}</span>
              <el-tag size="small" type="warning">还需 {{ getRemainCount(row) }} 次</el-tag>
            </div>
          </template>
          <template v-else-if="row.status === 'APPROVED'">
            <span class="progress-done">审批完成</span>
          </template>
          <template v-else-if="row.status === 'REJECTED'">
            <span class="progress-rejected">已拒绝</span>
          </template>
        </template>
      </el-table-column>
      <el-table-column label="审批意见" prop="opinion" show-overflow-tooltip />
      <el-table-column label="操作" width="80" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click.stop="openDetail(row)">详情</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 申请详情抽屉 -->
    <el-drawer v-model="detailDrawerVisible" title="申请详情" size="480px" direction="rtl">
      <div v-if="selectedRow" class="detail-drawer">
        <!-- 状态 -->
        <div class="detail-status-bar" :class="'status-bg-' + selectedRow.status">
          <el-icon size="28">
            <component :is="getStatusIcon(selectedRow.status)" />
          </el-icon>
          <span class="detail-status-text">{{ getStatusLabel(selectedRow.status) }}</span>
        </div>

        <!-- 审批进度（仅 PENDING） -->
        <el-card v-if="selectedRow.status === 'PENDING'" class="detail-section" shadow="never">
          <template #header><span class="section-title">审批进度</span></template>
          <el-steps :active="getStepActive(selectedRow)" finish-status="success" align-center>
            <el-step
              v-for="(step, i) in getApprovalSteps(selectedRow)"
              :key="i"
              :title="step.title"
              :description="step.desc"
            />
          </el-steps>
          <el-alert
            :title="`当前等待：${getProgressNode(selectedRow)}，还需 ${getRemainCount(selectedRow)} 次审批`"
            type="warning"
            :closable="false"
            style="margin-top: 16px"
          />
        </el-card>

        <!-- 申请信息 -->
        <el-card class="detail-section" shadow="never">
          <template #header><span class="section-title">申请信息</span></template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="申请单号">{{ selectedRow.recordId }}</el-descriptions-item>
            <el-descriptions-item label="申请类型">{{ getTypeLabel(selectedRow.applicationType) }}</el-descriptions-item>
            <el-descriptions-item label="申请人">{{ selectedRow.applicantName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="所属部门">{{ selectedRow.departmentName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="申请时间">{{ selectedRow.applyTime }}</el-descriptions-item>
            <el-descriptions-item label="申请原因">{{ selectedRow.reason || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 资产信息 -->
        <el-card class="detail-section" shadow="never">
          <template #header><span class="section-title">资产信息</span></template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="资产名称">{{ selectedRow.assetName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="资产编码">{{ selectedRow.assetCode || '-' }}</el-descriptions-item>
            <el-descriptions-item label="资产分类">{{ selectedRow.categoryName || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>

        <!-- 审批信息（非 PENDING） -->
        <el-card v-if="selectedRow.status !== 'PENDING'" class="detail-section" shadow="never">
          <template #header><span class="section-title">审批信息</span></template>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="审批人">{{ selectedRow.approverName || '-' }}</el-descriptions-item>
            <el-descriptions-item label="审批时间">{{ selectedRow.approveTime || '-' }}</el-descriptions-item>
            <el-descriptions-item label="审批意见">{{ selectedRow.opinion || '-' }}</el-descriptions-item>
          </el-descriptions>
        </el-card>
      </div>
    </el-drawer>

    <!-- 申请弹窗 -->
    <ApplicationDialog
      v-if="applyDialogVisible"
      v-model="applyDialogVisible"
      :type="applyType"
      @success="loadProcesses"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ArrowDown, Clock, CircleCheck, CircleClose, WarningFilled } from '@element-plus/icons-vue'
import { getMyProcesses } from '../../api/workflow'
import { exportCSV } from '../../utils/csv'
import { usePermission } from '../../composables/usePermission'
import ApplicationDialog from '../../components/workflow/ApplicationDialog.vue'
import type { WorkflowType } from '../../types/index'

const { hasRole } = usePermission()
const isEmployee = computed(() => !hasRole('System_Admin', 'Asset_Manager', 'Dept_Manager'))

const loading = ref(false)
const processes = ref<any[]>([])
const applyDialogVisible = ref(false)
const applyType = ref<WorkflowType>('BORROW')
const detailDrawerVisible = ref(false)
const selectedRow = ref<any>(null)

// 后端返回的 applicationType 是中文或英文枚举，做兼容映射
const TYPE_LABEL: Record<string, string> = {
  BORROW: '领用申请', RETURN: '归还申请', REPAIR: '报修申请', SCRAP: '报废申请',
  '领用': '领用申请', '归还': '归还申请', '报修': '报修申请', '报废': '报废申请',
}
const STATUS_MAP: Record<string, { label: string; type: 'warning' | 'success' | 'danger' }> = {
  PENDING: { label: '待审批', type: 'warning' },
  APPROVED: { label: '已通过', type: 'success' },
  REJECTED: { label: '已拒绝', type: 'danger' },
  '待审批': { label: '待审批', type: 'warning' },
  '已通过': { label: '已通过', type: 'success' },
  '已拒绝': { label: '已拒绝', type: 'danger' },
}

function getTypeLabel(t: string) { return TYPE_LABEL[t] ?? t }
function getStatusLabel(s: string) { return STATUS_MAP[s]?.label ?? s }
function getStatusType(s: string) { return STATUS_MAP[s]?.type ?? 'info' }

function getStatusIcon(status: string) {
  if (status === 'APPROVED') return CircleCheck
  if (status === 'REJECTED') return CircleClose
  return WarningFilled
}

/**
 * 根据申请类型、申请人角色和原始审批状态推导审批步骤列表
 *
 * 规则（来自工作流文档）：
 *   报修：所有角色 → 1步（资产管理员）
 *   System_Admin 发起领用/归还/报废 → 1步（资产管理员）
 *   Asset_Manager 发起领用/归还/报废 → 2步（行政部主管 → 资产管理员自己）
 *   Dept_Manager 发起领用/归还/报废 → 2步（自己 → 资产管理员）
 *   Employee 发起领用/归还/报废 → 2步（部门主管 → 资产管理员）
 */
function getApprovalSteps(row: any): { title: string; desc: string }[] {
  const type = row.applicationType
  const role = row.applicantRole as string | undefined

  // 报修：所有角色统一 1 步
  if (type === 'REPAIR') {
    return [
      { title: '发起申请', desc: '申请人' },
      { title: '资产管理员审批', desc: '资产管理员' },
    ]
  }

  // System_Admin 发起：跳过部门主管，只需 1 步
  if (role === 'System_Admin') {
    return [
      { title: '发起申请', desc: '申请人' },
      { title: '资产管理员审批', desc: '资产管理员' },
    ]
  }

  // Asset_Manager 发起：行政部主管 → 资产管理员（自己）
  if (role === 'Asset_Manager') {
    if (row.auditStatus === '审批中') {
      return [
        { title: '发起申请', desc: '申请人' },
        { title: '行政部主管审批', desc: '已通过' },
        { title: '资产管理员审批', desc: '资产管理员（自己）' },
      ]
    }
    return [
      { title: '发起申请', desc: '申请人' },
      { title: '行政部主管审批', desc: '行政部主管' },
      { title: '资产管理员审批', desc: '资产管理员（自己）' },
    ]
  }

  // Dept_Manager / Employee：部门主管 → 资产管理员
  if (row.auditStatus === '审批中') {
    return [
      { title: '发起申请', desc: '申请人' },
      { title: '部门主管审批', desc: '已通过' },
      { title: '资产管理员审批', desc: '资产管理员' },
    ]
  }
  return [
    { title: '发起申请', desc: '申请人' },
    { title: '部门主管审批', desc: role === 'Dept_Manager' ? '部门主管（自己）' : '部门主管' },
    { title: '资产管理员审批', desc: '资产管理员' },
  ]
}

/** 当前激活步骤索引（el-steps active 从 0 开始） */
function getStepActive(row: any): number {
  const steps = getApprovalSteps(row)
  if (row.status !== 'PENDING') return steps.length
  if (row.auditStatus === '审批中') return steps.length - 1  // 等待最后一步
  return 1  // 等待第二步
}

/** 当前等待的审批节点名称 */
function getProgressNode(row: any): string {
  const type = row.applicationType
  const role = row.applicantRole as string | undefined

  if (type === 'REPAIR') return '资产管理员'
  if (role === 'System_Admin') return '资产管理员'

  if (row.auditStatus === '审批中') return '资产管理员'

  if (role === 'Asset_Manager') return '行政部主管'
  return '部门主管'
}

/** 还需几次审批 */
function getRemainCount(row: any): number {
  const type = row.applicationType
  const role = row.applicantRole as string | undefined

  if (type === 'REPAIR') return 1
  if (role === 'System_Admin') return 1
  if (row.auditStatus === '审批中') return 1
  return 2
}

function openApply(type: string) {
  applyType.value = type as WorkflowType
  applyDialogVisible.value = true
}

function handleRowClick(row: any) {
  openDetail(row)
}

function openDetail(row: any) {
  selectedRow.value = row
  detailDrawerVisible.value = true
}

async function loadProcesses() {
  loading.value = true
  try { processes.value = await getMyProcesses() }
  finally { loading.value = false }
}

function handleExport() {
  exportCSV(
    [
      { label: '申请类型', key: 'typeLabel' },
      { label: '资产名称', key: 'assetName' },
      { label: '申请时间', key: 'applyTime' },
      { label: '状态', key: 'statusLabel' },
      { label: '审批意见', key: 'opinion' },
    ],
    processes.value.map(p => ({
      ...p,
      typeLabel: getTypeLabel(p.applicationType),
      statusLabel: getStatusLabel(p.status),
    })),
    '我的申请',
  )
}

onMounted(loadProcesses)
</script>

<style scoped>
.my-applications-page { padding: 20px; }
.page-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.page-header h2 { margin: 0; }
.header-actions { display: flex; gap: 8px; }

/* 进度列 */
.progress-cell {
  display: flex;
  align-items: center;
  gap: 6px;
  flex-wrap: wrap;
}
.progress-node {
  font-size: 13px;
  color: #fa8c16;
}
.progress-done { color: #52c41a; font-size: 13px; }
.progress-rejected { color: #ff4d4f; font-size: 13px; }

/* 详情抽屉 */
.detail-drawer { padding: 0 4px; }
.detail-status-bar {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 16px 20px;
  border-radius: 8px;
  margin-bottom: 16px;
  font-size: 16px;
  font-weight: 600;
}
.status-bg-PENDING { background: #fff7e6; color: #fa8c16; }
.status-bg-APPROVED { background: #f6ffed; color: #52c41a; }
.status-bg-REJECTED { background: #fff1f0; color: #ff4d4f; }
.detail-status-text { font-size: 16px; font-weight: 600; }
.detail-section { margin-bottom: 16px; }
.section-title { font-weight: 600; font-size: 14px; }
</style>
