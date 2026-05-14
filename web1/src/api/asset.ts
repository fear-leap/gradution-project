import { get, post, put } from '../utils/request'
import type { Asset, AssetQueryParams, AssetFormData, AssetHistory, AssetStatus, PaginatedResult } from '../types/index'

export function getAssetList(params: AssetQueryParams): Promise<PaginatedResult<Asset>> {
  return get<PaginatedResult<Asset>>('/api/asset/list', params)
}

export function getCategories(): Promise<{ categoryid: number; categoryName: string }[]> {
  return get<{ categoryid: number; categoryName: string }[]>('/api/asset/categories')
}

export function getAssetDetail(id: number): Promise<Asset> {
  return get<Asset>(`/api/asset/detail/${id}`)
}

export function addAsset(data: AssetFormData): Promise<void> {
  return post<void>('/api/asset/add', data)
}

export function updateAssetStatus(data: { assetId: number; status: AssetStatus; reason: string }): Promise<void> {
  // 后端接收字段名为 assetid（小写），需要转换
  return put<void>('/api/asset/updateStatus', {
    assetid: data.assetId,
    status: data.status,
    reason: data.reason,
  })
}

export function getAssetHistory(id: number): Promise<AssetHistory[]> {
  return get<AssetHistory[]>(`/api/asset/history/${id}`)
}

export function getIdleAssets(): Promise<Asset[]> {
  return get<Asset[]>('/api/asset/idle')
}

export function getMyAssets(): Promise<Asset[]> {
  return get<Asset[]>('/api/asset/myAssets')
}

export function getAssetQRCode(assetCode: string): Promise<string> {
  return get<string>(`/api/asset/qrcode/${assetCode}`)
}

export function repairResult(data: { assetId: number; result: 'complete' | 'scrap'; remark?: string }): Promise<void> {
  return post<void>('/api/asset/repairResult', data)
}
