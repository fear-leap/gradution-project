import { post } from '../utils/request'
import type { RoleType, LoginResponse } from '../types/index'

interface AuthState {
  token: string | null
  userid: number | null
  username: string | null
  realname: string | null
  roleType: RoleType | null
  departmentName: string | null
  expireTime: number | null
}

export function useAuth() {
  function getAuthState(): AuthState {
    const token = sessionStorage.getItem('token') ?? null
    const userInfoStr = sessionStorage.getItem('userInfo')

    if (!userInfoStr) {
      return {
        token,
        userid: null,
        username: null,
        realname: null,
        roleType: null,
        departmentName: null,
        expireTime: null,
      }
    }

    try {
      const userInfo = JSON.parse(userInfoStr)
      return {
        token,
        userid: userInfo.userid ?? null,
        username: userInfo.username ?? null,
        realname: userInfo.realname ?? null,
        roleType: userInfo.roleType ?? null,
        departmentName: userInfo.departmentName ?? null,
        expireTime: userInfo.expireTime ?? null,
      }
    } catch {
      return {
        token,
        userid: null,
        username: null,
        realname: null,
        roleType: null,
        departmentName: null,
        expireTime: null,
      }
    }
  }

  async function login(username: string, password: string): Promise<void> {
    // 后端 @RequestParam 接收，需用 URLSearchParams 发送 form-urlencoded
    const params = new URLSearchParams()
    params.append('username', username)
    params.append('password', password)
    const response = await post<LoginResponse>('/api/auth/login', params)
    const { token, userid, username: uname, realname, roleType, departmentName, expireTime } = response

    sessionStorage.setItem('token', token)
    sessionStorage.setItem('userInfo', JSON.stringify({ userid, username: uname, realname, roleType, departmentName, expireTime }))
  }

  async function logout(): Promise<void> {
    try {
      await post<void>('/api/auth/logout')
    } finally {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('userInfo')
      window.location.href = '/login'
    }
  }

  function isAuthenticated(): boolean {
    return !!sessionStorage.getItem('token')
  }

  function getRole(): RoleType | null {
    return getAuthState().roleType
  }

  return {
    getAuthState,
    login,
    logout,
    isAuthenticated,
    getRole,
  }
}
