import { get, put } from '../utils/request'
import instance from '../utils/request'
import type { Alert, AlertQueryParams, PaginatedResult } from '../types/index'

export function getAlerts(params: AlertQueryParams): Promise<PaginatedResult<Alert>> {
  return get<PaginatedResult<Alert>>('/api/alerts', params)
}

export function markRead(alertId: number): Promise<void> {
  return put<void>(`/api/alerts/${alertId}/read`)
}

export function batchMarkRead(alertIds: number[]): Promise<void> {
  // 后端 @RequestBody List<Integer>，直接发送数组，不要包装成对象
  return instance.put('/api/alerts/batchRead', alertIds) as unknown as Promise<void>
}

export function getUnreadCount(): Promise<number> {
  return get<number>('/api/alerts/unreadCount')
}

export function saveThreshold(data: { categoryId: number; threshold: number }): Promise<void> {
  // 后端 @RequestParam，通过 query string 传参
  return instance.put('/api/alerts/threshold', null, { params: data }) as unknown as Promise<void>
}
