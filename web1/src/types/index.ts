// 角色类型
export type RoleType = 'System_Admin' | 'Asset_Manager' | 'Dept_Manager' | 'Employee'

// 资产状态
export type AssetStatus = 'IDLE' | 'IN_USE' | 'REPAIRING' | 'SCRAPPED'

// 工作流类型
export type WorkflowType = 'BORROW' | 'RETURN' | 'REPAIR' | 'SCRAP'

// 审批状态
export type ApprovalStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

// 统一后端响应
export interface ApiResponse<T = any> {
  code: number
  message: string
  data: T
  timestamp: number
}

// 分页响应
export interface PaginatedResult<T> {
  total: number
  pageNum: number
  pageSize: number
  pages: number
  list: T[]
}

// 登录响应
export interface LoginResponse {
  token: string
  userid: number
  username: string
  realname: string
  roleType: RoleType
  departmentName: string
  expireTime: number
}

// 资产信息
export interface Asset {
  assetid: number
  assetname: string
  assetcode: string
  categoryid: number
  categoryName: string
  status: AssetStatus
  departmentName: string
  userName: string          // 后端字段名
  responsiblePerson?: string // 兼容字段
  purchaseDate: string
  purchasePrice: number     // 后端字段名
  originalValue?: number    // 兼容字段
  brand: string
  model: string
  location: string
  remark: string
  qrcodeData: string
  pendingApproval?: string
  createTime: string
  lastUseTime: string
}

// 资产查询参数
export interface AssetQueryParams {
  assetname?: string
  assetcode?: string
  status?: AssetStatus | ''
  departmentName?: string
  categoryid?: number | ''
  categoryName?: string
  pageNum: number
  pageSize: number
}

// 资产表单数据
export interface AssetFormData {
  assetname: string
  assetcode: string
  categoryid: number
  departmentName: string
  purchaseDate: string
  originalValue: number
  brand?: string
  location?: string
  remark?: string
}

// 资产变更历史
export interface AssetHistory {
  id: number
  assetid: number
  changeType: string
  changeDescription: string
  operatorName: string
  changeTime: string
}

// 待审批任务
export interface PendingTask {
  taskId: string
  recordid: number
  workflowType: WorkflowType
  assetname: string
  applicantName: string
  applyTime: string
  reason: string
}

// 我的申请
export interface MyProcess {
  recordid: number
  workflowType: WorkflowType
  assetname: string
  applyTime: string
  status: ApprovalStatus
  opinion: string
}

// 看板汇总
export interface DashboardSummary {
  totalAssets: number
  inUseAssets: number
  idleAssets: number
  repairingAssets: number
  scrappedAssets: number
  idleRate?: number
  totalValue?: number
}

// 部门资产价值
export interface DeptValue {
  departmentName: string
  totalValue: number
}

// 类别资产分布
export interface CategoryDistribution {
  categoryName: string
  assetCount: number
  percentage?: string
}

// 盘点任务
export interface InventoryTask {
  taskid: number
  taskName: string
  responsiblePerson: string
  planStartDate: string
  planEndDate: string
  status: 'NOT_STARTED' | 'IN_PROGRESS' | 'COMPLETED'
  scope: string
}

// 盘点任务创建表单
export interface InventoryTaskForm {
  taskName: string
  responsiblePerson: string
  scope: string
  planStartDate: string
  planEndDate: string
}

// 盘点差异报告
export interface DiffReportData {
  summary: {
    totalCount: number
    normalCount: number
    surplusCount: number
    lossCount: number
    statusDiffCount: number
  }
  details: DiffRecord[]
}

export interface DiffRecord {
  diffid?: number
  taskid?: number
  assetid?: number
  assetcode: string
  assetname?: string
  bookStatus: string  // 可能是中文：'在用'、'闲置'、'不存在'等
  actualStatus: string  // 可能是中文
  diffType: string  // 中文：'正常'、'盘盈'、'盘亏'、'状态异常'
  operatorName?: string
  diffTime?: string
  remark?: string
}

// 预警消息
export interface Alert {
  alertid: number
  alertType: string
  content: string
  level: '低' | '中' | '高'
  sendTime: string
  isRead: 0 | 1
}

// 预警查询参数
export interface AlertQueryParams {
  isRead?: 0 | 1
  alertType?: string
  pageNum: number
  pageSize: number
}

// 菜单项
export interface MenuItem {
  path: string
  title: string
  icon: string
  roles: RoleType[]
  children?: MenuItem[]
}

// 用户信息
export interface User {
  userid: number
  username: string
  realname: string
  roleType: RoleType
  departmentName: string
}

// 新增用户表单
export interface UserFormData {
  username: string
  password: string
  realname: string
  roleType: RoleType
  departmentName: string
}

// 阈值配置项
export interface ThresholdConfig {
  categoryId: number
  categoryName: string
  threshold: number  // 0-100
}
