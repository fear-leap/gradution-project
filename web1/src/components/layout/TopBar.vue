<template>
  <div class="top-bar">
    <div class="top-bar-left">
      <el-button
        :icon="collapsed ? Expand : Fold"
        text
        size="large"
        @click="emit('toggle')"
        class="collapse-btn"
      />
    </div>
    <div class="top-bar-right">
      <span class="realname">{{ authState.realname }}</span>
      <el-tag v-if="authState.roleType" type="info" class="role-tag">
        {{ roleLabel }}
      </el-tag>
      <el-button type="danger" plain size="small" @click="handleLogout">登出</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { Fold, Expand } from '@element-plus/icons-vue'
import { useAuth } from '../../composables/useAuth'
import { ROLE_TYPE_MAP } from '../../utils/constants'

defineProps<{
  collapsed: boolean
}>()

const emit = defineEmits<{
  toggle: []
}>()

const { getAuthState, logout } = useAuth()
const authState = computed(() => getAuthState())
const roleLabel = computed(() => {
  const role = authState.value.roleType
  return role ? ROLE_TYPE_MAP[role] : ''
})

async function handleLogout() {
  await logout()
}
</script>

<style scoped>
.top-bar {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 16px;
  background-color: #fff;
}

.top-bar-left {
  display: flex;
  align-items: center;
}

.collapse-btn {
  font-size: 20px;
}

.top-bar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}

.realname {
  font-size: 14px;
  color: #333;
}

.role-tag {
  cursor: default;
}
</style>
