import { upload } from '../utils/request'

interface UploadResult {
  fileUrl: string
  fileName: string
  fileSize: number
}

export function uploadFile(file: File, type?: string): Promise<UploadResult> {
  return upload<UploadResult>('/api/upload/file', file, type ? { type } : undefined)
}
