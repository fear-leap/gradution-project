<template>
  <div class="side-menu">
    <div class="logo" :class="{ collapsed: collapsed }">
      <span v-if="!collapsed" class="logo-text">资产管理系统</span>
      <span v-else class="logo-icon">AMS</span>
    </div>
    <el-menu
      :default-active="currentPath"
      :collapse="collapsed"
      background-color="#304156"
      text-color="#bfcbd9"
      active-text-color="#409EFF"
      :collapse-transition="false"
      class="side-menu-nav"
    >
      <MenuItemRenderer
        v-for="item in menuItems"
        :key="item.path"
        :item="item"
        @navigate="navigate"
      />
    </el-menu>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { usePermission } from '../../composables/usePermission'
import MenuItemRenderer from './MenuItemRenderer.vue'

defineProps<{
  collapsed: boolean
}>()

const router = useRouter()
const route = useRoute()
const { getMenuItems } = usePermission()

const menuItems = computed(() => getMenuItems())
const currentPath = computed(() => route.path)

function navigate(path: string) {
  router.push(path)
}
</script>

<style scoped>
.side-menu {
  height: 100%;
  display: flex;
  flex-direction: column;
  background-color: #304156;
}

.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background-color: #263445;
  color: #fff;
  font-size: 16px;
  font-weight: bold;
  white-space: nowrap;
}

.logo.collapsed .logo-icon {
  font-size: 12px;
}

.side-menu-nav {
  flex: 1;
  border-right: none;
  overflow-y: auto;
  overflow-x: hidden;
}
</style>
