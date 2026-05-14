import { get, post } from '../utils/request'
import type { PendingTask, MyProcess } from '../types/index'

// 所有工作流申请接口后端用 @RequestParam，需用 URLSearchParams
function toParams(obj: Record<string, any>): URLSearchParams {
  const p = new URLSearchParams()
  Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null) p.append(k, String(v)) })
  return p
}

export function applyBorrow(data: { assetId: number; reason: string }): Promise<void> {
  return post<void>('/api/workflow/applyBorrow', toParams(data))
}

export function applyReturn(data: { assetId: number; reason: string }): Promise<void> {
  return post<void>('/api/workflow/applyReturn', toParams(data))
}

export function applyRepair(data: { assetId: number; reason: string; faultDescription?: string; attachments?: string }): Promise<void> {
  return post<void>('/api/workflow/applyRepair', toParams(data))
}

export function applyScrap(data: { assetId: number; reason: string }): Promise<void> {
  return post<void>('/api/workflow/applyScrap', toParams(data))
}

export function getPendingTasks(): Promise<PendingTask[]> {
  return get<PendingTask[]>('/api/workflow/pendingTasks')
}

export function approve(data: { taskId: string; approved: boolean; comment?: string }): Promise<void> {
  return post<void>('/api/workflow/approve', toParams(data))
}

export function getMyProcesses(): Promise<any[]> {
  return get<any[]>('/api/workflow/myProcesses')
}
