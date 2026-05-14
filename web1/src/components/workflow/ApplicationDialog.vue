<template>
  <el-dialog
    :model-value="modelValue"
    :title="dialogTitle"
    width="500px"
    @update:model-value="$emit('update:modelValue', $event)"
    @closed="onClosed"
  >
    <el-form ref="formRef" :model="form" label-width="90px">
      <!-- 资产选择 -->
      <el-form-item label="选择资产" prop="assetid" :rules="[{ required: true, message: '请选择资产', trigger: 'change' }]">
        <el-select v-model="form.assetid" placeholder="请选择资产" style="width: 100%" filterable>
          <el-option
            v-for="asset in assetOptions"
            :key="asset.assetid"
            :label="`${asset.assetname}（${asset.assetcode}）`"
            :value="asset.assetid"
          />
        </el-select>
      </el-form-item>

      <!-- 申请原因 / 故障描述 / 报废原因 -->
      <el-form-item :label="reasonLabel" prop="reason" :rules="[{ required: true, message: `${reasonLabel}不能为空`, trigger: 'blur' }]">
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          :placeholder="`请输入${reasonLabel}`"
        />
      </el-form-item>

      <!-- 附件上传（仅 REPAIR） -->
      <el-form-item v-if="type === 'REPAIR'" label="附件图片">
        <el-upload
          :http-request="handleUpload"
          :limit="3"
          accept="image/*"
          list-type="picture-card"
          :on-exceed="onExceed"
          :on-remove="onRemove"
        >
          <el-icon><Plus /></el-icon>
        </el-upload>
        <div class="upload-tip">最多上传 3 张图片</div>
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">取消</el-button>
      <el-button type="primary" :disabled="!canSubmit" :loading="submitting" @click="handleSubmit">
        提交申请
      </el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import type { FormInstance } from 'element-plus'
import { applyBorrow, applyReturn, applyRepair, applyScrap } from '../../api/workflow'
import { getIdleAssets, getMyAssets } from '../../api/asset'
import { uploadFile } from '../../api/upload'
import type { Asset, WorkflowType } from '../../types/index'

const props = defineProps<{
  modelValue: boolean
  type: WorkflowType
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const formRef = ref<FormInstance>()
const assetOptions = ref<Asset[]>([])
const submitting = ref(false)
const fileUrls = ref<string[]>([])

const form = ref({
  assetid: null as number | null,
  reason: '',
})

const dialogTitle = computed(() => {
  const map: Record<WorkflowType, string> = {
    BORROW: '领用申请',
    RETURN: '归还申请',
    REPAIR: '报修申请',
    SCRAP: '报废申请',
  }
  return map[props.type]
})

const reasonLabel = computed(() => {
  if (props.type === 'REPAIR') return '故障描述'
  if (props.type === 'SCRAP') return '报废原因'
  return '申请原因'
})

const canSubmit = computed(() => {
  return !!form.value.assetid && form.value.reason.trim().length > 0
})

async function loadAssets() {
  try {
    if (props.type === 'BORROW' || props.type === 'SCRAP') {
      assetOptions.value = await getIdleAssets()
    } else {
      assetOptions.value = await getMyAssets()
    }
  } catch {
    assetOptions.value = []
  }
}

// 组件通过 v-if 创建，onMounted 时加载资产列表
onMounted(() => { loadAssets() })

function onClosed() {
  form.value = { assetid: null, reason: '' }
  fileUrls.value = []
  formRef.value?.clearValidate()
}

async function handleUpload(options: any) {
  try {
    const result = await uploadFile(options.file)
    fileUrls.value.push(result.fileUrl)
    options.onSuccess(result)
  } catch (err) {
    options.onError(err)
    ElMessage.error('文件上传失败')
  }
}

function onExceed() {
  ElMessage.warning('最多上传 3 张图片')
}

function onRemove(file: any) {
  // Remove by matching url if available
  const url = file.response?.fileUrl
  if (url) {
    fileUrls.value = fileUrls.value.filter(u => u !== url)
  }
}

async function handleSubmit() {
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const assetId = form.value.assetid!
    const reason = form.value.reason.trim()

    if (props.type === 'BORROW') {
      await applyBorrow({ assetId, reason })
    } else if (props.type === 'RETURN') {
      await applyReturn({ assetId, reason })
    } else if (props.type === 'REPAIR') {
      await applyRepair({ assetId, reason, faultDescription: reason, attachments: fileUrls.value.join(',') })
    } else if (props.type === 'SCRAP') {
      await applyScrap({ assetId, reason })
    }

    ElMessage.success('申请提交成功')
    emit('update:modelValue', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.upload-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
