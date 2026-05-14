<template>
  <el-dialog v-model="visible" title="发起申请" width="500px" @closed="handleClosed">

    <!-- 资产信息 -->
    <div v-if="asset" class="asset-info-block">
      <el-descriptions :column="2" border size="small" style="margin-bottom: 16px">
        <el-descriptions-item label="资产名称">{{ asset.assetname }}</el-descriptions-item>
        <el-descriptions-item label="资产编码">{{ asset.assetcode }}</el-descriptions-item>
        <el-descriptions-item label="当前状态">
          <el-tag :type="statusType">{{ asset.status }}</el-tag>
        </el-descriptions-item>
        <el-descriptions-item label="所属部门">{{ asset.departmentName || '-' }}</el-descriptions-item>
      </el-descriptions>
    </div>

    <!-- 申请类型选择 -->
    <div class="apply-type-selector">
      <div class="selector-label">申请类型 <span class="required">*</span></div>
      <div class="type-options">
        <div
          v-for="opt in availableTypes"
          :key="opt.value"
          :class="['type-option', { active: form.applyType === opt.value }]"
          @click="form.applyType = opt.value"
        >
          <el-icon class="type-icon" :color="opt.color">
            <component :is="opt.icon" />
          </el-icon>
          <div class="type-content">
            <div class="type-title">{{ opt.label }}</div>
            <div class="type-desc">{{ opt.desc }}</div>
          </div>
        </div>
      </div>
    </div>

    <!-- 表单 -->
    <el-form ref="formRef" :model="form" :rules="rules" label-width="90px" style="margin-top: 4px">
      <!-- 报修专用：故障描述 -->
      <el-form-item v-if="form.applyType === 'repair'" label="故障描述" prop="faultDescription">
        <el-input
          v-model="form.faultDescription"
          type="textarea"
          :rows="2"
          placeholder="请描述故障情况"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
      <el-form-item label="申请原因" prop="reason">
        <el-input
          v-model="form.reason"
          type="textarea"
          :rows="3"
          :placeholder="reasonPlaceholder"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button
        type="primary"
        :loading="submitting"
        :disabled="!form.applyType"
        @click="handleSubmit"
      >
        提交申请
      </el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts">
export default { name: 'StatusChangeDialog' }
</script>

<script setup lang="ts">
import { ref, computed, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { Tools, Delete } from '@element-plus/icons-vue'
import type { FormInstance, FormRules } from 'element-plus'
import { applyRepair, applyScrap } from '../../api/workflow'
import type { Asset } from '../../types/index'
import { ASSET_STATUS_MAP } from '../../utils/constants'

const props = defineProps<{
  modelValue: boolean
  asset?: Asset | null
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

// 申请类型定义
const ALL_TYPES = [
  {
    value: 'repair',
    label: '报修申请',
    desc: '资产出现故障，申请送修，审批通过后状态变为「维修中」',
    icon: 'Tools',
    color: '#e6a23c',
    allowedStatus: ['在用', '闲置'],   // 在用和闲置都可以报修
  },
  {
    value: 'scrap',
    label: '报废申请',
    desc: '资产达到报废条件，申请报废，审批通过后状态变为「已报废」',
    icon: 'Delete',
    color: '#f56c6c',
    allowedStatus: ['闲置', '在用'],   // 维修中不允许直接报废，需先登记维修结果
  },
]

const visible = ref(props.modelValue)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const form = ref<{ applyType: string; reason: string; faultDescription: string }>({
  applyType: '',
  reason: '',
  faultDescription: '',
})

// 根据资产当前状态过滤可用申请类型
const availableTypes = computed(() => {
  const status = props.asset?.status ?? ''
  return ALL_TYPES.filter(t => t.allowedStatus.includes(status))
})

const statusType = computed(() => {
  return (ASSET_STATUS_MAP as any)[props.asset?.status ?? '']?.type ?? 'info'
})

const reasonPlaceholder = computed(() => {
  if (form.value.applyType === 'repair') return '请输入报修原因'
  if (form.value.applyType === 'scrap') return '请输入报废原因（如：超过使用年限、严重损坏等）'
  return '请输入申请原因'
})

const rules = computed<FormRules>(() => ({
  faultDescription: form.value.applyType === 'repair'
    ? [{ required: true, message: '请填写故障描述', trigger: 'blur' }]
    : [],
  reason: [{ required: true, message: '请填写申请原因', trigger: 'blur' }],
}))

watch(() => props.modelValue, val => {
  visible.value = val
  if (val) {
    // 打开时根据可用类型自动选中第一个
    const types = availableTypes.value
    form.value = {
      applyType: types.length === 1 ? types[0].value : '',
      reason: '',
      faultDescription: '',
    }
    formRef.value?.clearValidate()
  }
})
watch(visible, val => { if (!val) emit('update:modelValue', false) })
function handleClosed() { emit('update:modelValue', false) }

async function handleSubmit() {
  if (!formRef.value || !props.asset) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return

  submitting.value = true
  try {
    const assetId = props.asset.assetid

    if (form.value.applyType === 'repair') {
      await applyRepair({
        assetId,
        reason: form.value.reason,
        faultDescription: form.value.faultDescription,
      })
      ElMessage.success('报修申请已提交，等待审批')
    } else if (form.value.applyType === 'scrap') {
      await applyScrap({
        assetId,
        reason: form.value.reason,
      })
      ElMessage.success('报废申请已提交，等待审批')
    }

    visible.value = false
    emit('success')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.asset-info-block { margin-bottom: 4px; }

.apply-type-selector { margin-bottom: 16px; }

.selector-label {
  font-size: 14px;
  color: #606266;
  font-weight: 500;
  margin-bottom: 10px;
}
.required { color: #f56c6c; margin-left: 2px; }

.type-options {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.type-option {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  padding: 12px 14px;
  border: 2px solid #dcdfe6;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  background: #fafafa;
}

.type-option:hover {
  border-color: #409eff;
  background: #f0f7ff;
}

.type-option.active {
  border-color: #409eff;
  background: #ecf5ff;
  box-shadow: 0 0 0 1px #409eff inset;
}

.type-icon {
  font-size: 20px;
  margin-top: 2px;
  flex-shrink: 0;
}

.type-content { flex: 1; }

.type-title {
  font-size: 14px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 3px;
}

.type-desc {
  font-size: 12px;
  color: #909399;
  line-height: 1.4;
}
</style>
