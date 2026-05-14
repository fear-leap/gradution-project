import { get, post } from '../utils/request'
import instance from '../utils/request'
import type { InventoryTask, InventoryTaskForm, DiffReportData } from '../types/index'

export function createTask(data: InventoryTaskForm): Promise<void> {
  return post<void>('/api/inventory/createTask', data)
}

export function getTasks(params?: { taskStatus?: string; responsibleId?: number }): Promise<any[]> {
  return get<any[]>('/api/inventory/tasks', params)
}

export function getDiffReport(taskId: number): Promise<DiffReportData> {
  return get<DiffReportData>(`/api/inventory/diffReport/${taskId}`)
}

// 后端 @RequestParam，通过 query string 传参
export function updateTaskStatus(taskId: number, status: string): Promise<void> {
  return instance.put('/api/inventory/updateStatus', null, {
    params: { taskId, status }
  }) as unknown as Promise<void>
}
