import { get, post } from '../utils/request'
import type { RoleType } from '../types/index'

// 后端用 @RequestParam，需用 URLSearchParams
function toParams(obj: Record<string, any>): URLSearchParams {
  const p = new URLSearchParams()
  Object.entries(obj).forEach(([k, v]) => { if (v !== undefined && v !== null) p.append(k, String(v)) })
  return p
}

export function getUserList(): Promise<any[]> {
  return get<any[]>('/api/user/list')
}

export function addUser(data: {
  username: string; password: string; realname?: string
  departmentName?: string; roleType: string; phone?: string; email?: string
}): Promise<void> {
  return post<void>('/api/user/add', toParams(data))
}

export function updateUserRole(data: { userid: number; roleType: RoleType }): Promise<void> {
  return post<void>('/api/user/updateRole', toParams(data))
}

export function getDepartments(): Promise<string[]> {
  return get<string[]>('/api/user/departments')
}
