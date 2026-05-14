<template>
  <el-dialog v-model="visible" title="新增资产" width="600px" @closed="handleClosed">
    <el-form ref="formRef" :model="form" :rules="rules" label-width="100px">
      <el-form-item label="资产名称" prop="assetname">
        <el-input v-model="form.assetname" placeholder="请输入资产名称" />
      </el-form-item>
      <el-form-item label="资产分类" prop="categoryname">
        <el-select v-model="form.categoryname" placeholder="请选择资产分类" style="width: 100%" filterable allow-create>
          <el-option v-for="c in categories" :key="c.categoryid" :label="c.categoryName" :value="c.categoryName" />
        </el-select>
      </el-form-item>
      <el-form-item label="所属部门" prop="departmentName">
        <el-input v-model="form.departmentName" placeholder="请输入所属部门" />
      </el-form-item>
      <el-form-item label="购入日期" prop="purchaseDate">
        <el-date-picker v-model="form.purchaseDate" type="date" placeholder="请选择购入日期" value-format="YYYY-MM-DD" style="width: 100%" />
      </el-form-item>
      <el-form-item label="资产原值">
        <el-input-number v-model="form.purchasePrice" :min="0" :precision="2" placeholder="选填" style="width: 100%" :controls="false" />
      </el-form-item>
      <el-form-item label="品牌型号">
        <el-input v-model="form.brand" placeholder="选填" />
      </el-form-item>
      <el-form-item label="存放位置">
        <el-input v-model="form.location" placeholder="选填" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="3" placeholder="选填" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">提交</el-button>
    </template>
  </el-dialog>
</template>

<script lang="ts">
export default { name: 'AssetForm' }
</script>

<script setup lang="ts">
import { ref, watch, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { addAsset, getCategories } from '../../api/asset'

const props = defineProps<{ modelValue: boolean }>()
const emit = defineEmits<{
  (e: 'update:modelValue', val: boolean): void
  (e: 'success'): void
}>()

const visible = ref(props.modelValue)
const submitting = ref(false)
const formRef = ref<FormInstance>()
const categories = ref<{ categoryid: number; categoryName: string }[]>([])

const defaultForm = () => ({
  assetname: '', categoryname: '',
  departmentName: '', purchaseDate: '',
  purchasePrice: undefined as number | undefined,
  brand: '', location: '', remark: '',
})
const form = ref(defaultForm())

const rules: FormRules = {
  assetname: [{ required: true, message: '请输入资产名称', trigger: 'blur' }],
  categoryname: [{ required: true, message: '请选择或输入资产分类', trigger: 'change' }],
  departmentName: [{ required: true, message: '请输入所属部门', trigger: 'blur' }],
  purchaseDate: [{ required: true, message: '请选择购入日期', trigger: 'change' }],
}

onMounted(async () => {
  try { categories.value = await getCategories() } catch { categories.value = [] }
})

watch(() => props.modelValue, val => {
  visible.value = val
  if (val) { form.value = defaultForm(); formRef.value?.clearValidate() }
})
watch(visible, val => { if (!val) emit('update:modelValue', false) })
function handleClosed() { emit('update:modelValue', false) }

async function handleSubmit() {
  if (!formRef.value) return
  const valid = await formRef.value.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    // 后端自动生成资产编码，AssetDTO 支持 categoryname 字段
    await addAsset(form.value as any)
    ElMessage.success('新增成功')
    visible.value = false
    emit('success')
  } finally { submitting.value = false }
}
</script>
