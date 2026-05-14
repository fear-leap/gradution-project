import axios, { type AxiosInstance, type AxiosResponse, type InternalAxiosRequestConfig } from 'axios'
import { ElMessage } from 'element-plus'
import type { ApiResponse } from '../types/index'

const instance: AxiosInstance = axios.create({
  baseURL: 'http://localhost:8080',
  timeout: 15000,
})

// 请求拦截器：注入 Authorization 头
instance.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = sessionStorage.getItem('token')
    if (token) {
      config.headers.set('Authorization', `Bearer ${token}`)
    }
    return config
  },
  (error) => Promise.reject(error)
)

// 响应拦截器：统一处理响应和错误
instance.interceptors.response.use(
  (response: AxiosResponse<ApiResponse>) => {
    const { code, message, data } = response.data
    if (code === 200) {
      return data
    }
    ElMessage.error(message)
    return Promise.reject(new Error(message))
  },
  (error) => {
    const status = error.response?.status

    if (status === 401) {
      sessionStorage.removeItem('token')
      sessionStorage.removeItem('userInfo')
      localStorage.clear()
      window.location.href = '/login'
      return Promise.reject(error)
    }

    if (status === 403) {
      ElMessage.error('权限不足')
      return Promise.reject(error)
    }

    if (status === 500) {
      ElMessage.error('服务器错误，请稍后重试')
      return Promise.reject(error)
    }

    // 网络异常或超时（无 response）
    ElMessage.error('网络连接异常')
    return Promise.reject(error)
  }
)

export function get<T>(url: string, params?: object): Promise<T> {
  return instance.get(url, { params }) as unknown as Promise<T>
}

export function post<T>(url: string, data?: object | URLSearchParams): Promise<T> {
  return instance.post(url, data) as unknown as Promise<T>
}

export function put<T>(url: string, data?: object): Promise<T> {
  return instance.put(url, data) as unknown as Promise<T>
}

export function upload<T>(url: string, file: File, extra?: object): Promise<T> {
  const formData = new FormData()
  formData.append('file', file)
  if (extra) {
    Object.entries(extra).forEach(([key, value]) => {
      formData.append(key, String(value))
    })
  }
  return instance.post(url, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }) as unknown as Promise<T>
}

export default instance
