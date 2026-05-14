import type { AssetStatus, RoleType, WorkflowType, ApprovalStatus } from '../types/index'

// 资产状态映射（后端存储中文状态值）
export const ASSET_STATUS_MAP: Record<string, { label: string; type: 'info' | 'success' | 'warning' | 'danger' }> = {
  // 中文状态值（后端原始数据）
  '闲置': { label: '闲置', type: 'info' },
  '在用': { label: '在用', type: 'success' },
  '维修中': { label: '维修中', type: 'warning' },
  '报废': { label: '已报废', type: 'danger' },
  '已报废': { label: '已报废', type: 'danger' },
  // 英文状态值（兼容前端变更操作）
  IDLE: { label: '闲置', type: 'info' },
  IN_USE: { label: '在用', type: 'success' },
  REPAIRING: { label: '维修中', type: 'warning' },
  SCRAPPED: { label: '已报废', type: 'danger' },
}

// 角色类型映射
export const ROLE_TYPE_MAP: Record<RoleType, string> = {
  System_Admin: '系统管理员',
  Asset_Manager: '资产管理员',
  Dept_Manager: '部门主管',
  Employee: '普通员工',
}

// 工作流类型映射
export const WORKFLOW_TYPE_MAP: Record<WorkflowType, string> = {
  BORROW: '借用申请',
  RETURN: '归还申请',
  REPAIR: '维修申请',
  SCRAP: '报废申请',
}

// 审批状态映射
export const APPROVAL_STATUS_MAP: Record<ApprovalStatus, { label: string; type: 'warning' | 'success' | 'danger' }> = {
  PENDING: { label: '待审批', type: 'warning' },
  APPROVED: { label: '已通过', type: 'success' },
  REJECTED: { label: '已拒绝', type: 'danger' },
}
