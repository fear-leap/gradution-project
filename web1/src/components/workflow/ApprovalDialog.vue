<template>
  <el-dialog
    :model-value="modelValue"
    title="审批"
    width="460px"
    @update:model-value="$emit('update:modelValue', $event)"
    @closed="onClosed"
  >
    <div v-if="task" class="task-info">
      <p><strong>申请类型：</strong>{{ getTypeLabel(task.recordType) }}</p>
      <p><strong>资产名称：</strong>{{ task.assetName }}</p>
      <p><strong>申请人：</strong>{{ task.applicantName }}</p>
      <p><strong>申请原因：</strong>{{ task.reason }}</p>
    </div>

    <el-form ref="formRef" :model="form" label-width="90px" style="margin-top: 16px">
      <el-form-item
        label="审批意见"
        prop="opinion"
        :rules="opinionRules"
      >
        <el-input
          v-model="form.opinion"
          type="textarea"
          :rows="3"
          placeholder="请输入审批意见（拒绝时必填）"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="$emit('update:modelValue', false)">取消</el-button>
      <el-button type="danger" :loading="submitting" @click="handleReject">拒绝</el-button>
      <el-button type="primary" :loading="submitting" @click="handleApprove">通过</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormItemRule } from 'element-plus'
import { approve } from '../../api/workflow'

const TYPE_LABEL: Record<string, string> = {
  '领用': '领用申请', '归还': '归还申请', '报修': '报修申请', '报废': '报废申请',
  BORROW: '领用申请', RETURN: '归还申请', REPAIR: '报修申请', SCRAP: '报废申请',
}
function getTypeLabel(t: string) { return TYPE_LABEL[t] ?? t ?? '-' }

const props = defineProps<{
  modelValue: boolean
  task: any
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const formRef = ref<FormInstance>()
const submitting = ref(false)
const rejectMode = ref(false)

const form = ref({ opinion: '' })

const opinionRules = computed<FormItemRule[]>(() => {
  if (rejectMode.value) {
    return [{ required: true, message: '拒绝时审批意见为必填', trigger: 'blur' }]
  }
  return []
})

function onClosed() {
  form.value = { opinion: '' }
  rejectMode.value = false
  formRef.value?.clearValidate()
}

async function submit(approved: boolean) {
  if (!props.task) return
  rejectMode.value = !approved
  const valid = await formRef.value?.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    await approve({
      taskId: props.task.taskId,
      approved,
      comment: form.value.opinion,
    })
    ElMessage.success('审批完成')
    emit('update:modelValue', false)
    emit('success')
  } finally {
    submitting.value = false
  }
}

async function handleApprove() {
  rejectMode.value = false
  await formRef.value?.clearValidate()
  await submit(true)
}

async function handleReject() {
  rejectMode.value = true
  await submit(false)
}
</script>

<style scoped>
.task-info p {
  margin: 4px 0;
  font-size: 14px;
}
</style>
