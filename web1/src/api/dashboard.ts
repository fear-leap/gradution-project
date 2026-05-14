import { get } from '../utils/request'
import type { DashboardSummary, DeptValue, CategoryDistribution } from '../types/index'

export function getSummary(): Promise<DashboardSummary> {
  return get<DashboardSummary>('/api/dashboard/summary')
}

export function getAssetValueByDept(): Promise<DeptValue[]> {
  return get<DeptValue[]>('/api/dashboard/assetValueByDept')
}

export function getAssetDistributionByCategory(): Promise<CategoryDistribution[]> {
  return get<CategoryDistribution[]>('/api/dashboard/assetDistributionByCategory')
}
