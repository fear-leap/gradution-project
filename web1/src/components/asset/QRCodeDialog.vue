<template>
  <el-dialog v-model="visible" title="资产二维码" width="400px" @closed="handleClosed">
    <div class="qrcode-container">
      <div v-if="loading" class="qrcode-loading">
        <el-icon class="is-loading"><Loading /></el-icon>
        <span>加载中...</span>
      </div>
      <template v-else-if="qrBase64">
        <img :src="qrBase64" alt="资产二维码" class="qrcode-img" />
        <p class="qrcode-code">{{ assetCode }}</p>
        <p class="qrcode-name">{{ assetName }}</p>
      </template>
      <el-empty v-else description="二维码加载失败" />
    </div>
    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
      <el-button type="primary" :disabled="!qrBase64" @click="handleDownload">下载</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts">
export default { name: 'QRCodeDialog' }
</script>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { Loading } from '@element-plus/icons-vue'
import { getAssetQRCode } from '../../api/asset'

const props = defineProps<{ modelValue: boolean; assetCode?: string; assetName?: string }>()
const emit = defineEmits<{ (e: 'update:modelValue', val: boolean): void }>()

const visible = ref(props.modelValue)
const qrBase64 = ref('')
const loading = ref(false)

watch(() => props.modelValue, val => { visible.value = val; if (!val) qrBase64.value = '' })
watch(visible, val => { if (!val) emit('update:modelValue', false) })
function handleClosed() { emit('update:modelValue', false) }

// 组件通过 v-if 创建时 modelValue 初始就是 true，用 onMounted 触发加载
onMounted(() => { if (props.modelValue) loadQRCode() })

async function loadQRCode() {
  if (!props.assetCode) return
  loading.value = true
  qrBase64.value = ''
  try { qrBase64.value = await getAssetQRCode(props.assetCode) }
  finally { loading.value = false }
}

function handleDownload() {
  if (!qrBase64.value || !props.assetCode) return
  const link = document.createElement('a')
  link.href = qrBase64.value
  link.download = `${props.assetCode}_qrcode.png`
  link.click()
}
</script>

<style scoped>
.qrcode-container { display: flex; flex-direction: column; align-items: center; padding: 16px 0; gap: 12px; }
.qrcode-loading { display: flex; flex-direction: column; align-items: center; gap: 8px; color: #909399; }
.qrcode-img { width: 200px; height: 200px; }
.qrcode-code { margin: 0; font-size: 14px; color: #606266; }
.qrcode-name { margin: 0; font-size: 16px; font-weight: 600; color: #303133; }
</style>
