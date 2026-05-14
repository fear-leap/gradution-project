<template>
  <div class="user-management-page">
    <div class="page-header">
      <el-button type="primary" @click="openAddDialog">新增用户</el-button>
    </div>

    <el-table v-loading="loading" :data="users" border stripe>
      <el-table-column label="用户名" prop="username" width="150" />
      <el-table-column label="真实姓名" prop="realname" width="150" />
      <el-table-column label="角色类型" prop="roleType" width="160">
        <template #default="{ row }">
          {{ ROLE_TYPE_MAP[row.roleType] }}
        </template>
      </el-table-column>
      <el-table-column label="所属部门" prop="departmentName" min-width="150" />
      <el-table-column label="操作" width="120" fixed="right">
        <template #default="{ row }">
          <el-button type="primary" link @click="openRoleDialog(row)">修改角色</el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 新增用户弹窗 -->
    <el-dialog v-model="addDialogVisible" title="新增用户" width="480px" @close="resetAddForm">
      <el-form ref="addFormRef" :model="addForm" :rules="addRules" label-width="90px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="addForm.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="addForm.password" type="password" placeholder="请输入密码" show-password />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realname">
          <el-input v-model="addForm.realname" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="角色类型" prop="roleType">
          <el-select v-model="addForm.roleType" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="(label, value) in ROLE_TYPE_MAP"
              :key="value"
              :label="label"
              :value="value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="所属部门" prop="departmentName">
          <el-input v-model="addForm.departmentName" placeholder="请输入所属部门" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="addDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleAddUser">确认</el-button>
      </template>
    </el-dialog>

    <!-- 修改角色弹窗 -->
    <el-dialog v-model="roleDialogVisible" title="修改角色" width="400px">
      <el-form label-width="90px">
        <el-form-item label="用户名">
          <span>{{ currentUser?.username }}</span>
        </el-form-item>
        <el-form-item label="角色类型">
          <el-select v-model="selectedRole" placeholder="请选择角色" style="width: 100%">
            <el-option
              v-for="(label, value) in ROLE_TYPE_MAP"
              :key="value"
              :label="label"
              :value="value"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="handleUpdateRole">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, reactive } from 'vue'
import { ElMessage } from 'element-plus'
import type { FormInstance, FormRules } from 'element-plus'
import { getUserList, addUser, updateUserRole } from '../../api/user'
import { ROLE_TYPE_MAP } from '../../utils/constants'
import type { User, UserFormData, RoleType } from '../../types/index'

const loading = ref(false)
const submitting = ref(false)
const users = ref<User[]>([])

// 新增用户
const addDialogVisible = ref(false)
const addFormRef = ref<FormInstance>()
const addForm = reactive<UserFormData>({
  username: '',
  password: '',
  realname: '',
  roleType: 'Employee',
  departmentName: '',
})
const addRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  realname: [{ required: true, message: '请输入真实姓名', trigger: 'blur' }],
  roleType: [{ required: true, message: '请选择角色类型', trigger: 'change' }],
  departmentName: [{ required: true, message: '请输入所属部门', trigger: 'blur' }],
}

// 修改角色
const roleDialogVisible = ref(false)
const currentUser = ref<User | null>(null)
const selectedRole = ref<RoleType>('Employee')

async function loadUsers() {
  loading.value = true
  try {
    users.value = await getUserList()
  } finally {
    loading.value = false
  }
}

function openAddDialog() {
  addDialogVisible.value = true
}

function resetAddForm() {
  addFormRef.value?.resetFields()
  addForm.username = ''
  addForm.password = ''
  addForm.realname = ''
  addForm.roleType = 'Employee'
  addForm.departmentName = ''
}

async function handleAddUser() {
  const valid = await addFormRef.value?.validate().catch(() => false)
  if (!valid) return
  submitting.value = true
  try {
    await addUser({ ...addForm })
    ElMessage.success('新增成功')
    addDialogVisible.value = false
    loadUsers()
  } finally {
    submitting.value = false
  }
}

function openRoleDialog(user: User) {
  currentUser.value = user
  selectedRole.value = user.roleType
  roleDialogVisible.value = true
}

async function handleUpdateRole() {
  if (!currentUser.value) return
  submitting.value = true
  try {
    await updateUserRole({ userid: currentUser.value.userid, roleType: selectedRole.value })
    ElMessage.success('角色修改成功')
    roleDialogVisible.value = false
    loadUsers()
  } finally {
    submitting.value = false
  }
}

onMounted(loadUsers)
</script>

<style scoped>
.user-management-page {
  padding: 20px;
}
.page-header {
  margin-bottom: 16px;
}
</style>
