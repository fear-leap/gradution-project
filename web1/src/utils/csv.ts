/**
 * CSV 导出工具
 * 纯前端实现，支持中文列名和特殊字符转义
 */
export function exportCSV(
  columns: { label: string; key: string }[],
  data: any[],
  filename: string,
): void {
  // BOM 头确保 Excel 正确识别中文
  const BOM = '\uFEFF'

  // 表头行
  const header = columns.map(col => escapeCSVField(col.label)).join(',')

  // 数据行
  const rows = data.map(row =>
    columns.map(col => escapeCSVField(String(row[col.key] ?? ''))).join(','),
  )

  const csvContent = BOM + [header, ...rows].join('\r\n')

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename.endsWith('.csv') ? filename : `${filename}.csv`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}

function escapeCSVField(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n') || value.includes('\r')) {
    return `"${value.replace(/"/g, '""')}"`
  }
  return value
}
