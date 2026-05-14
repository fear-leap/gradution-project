<template>
  <el-sub-menu v-if="item.children && item.children.length" :index="item.path">
    <template #title>
      <el-icon><component :is="item.icon" /></el-icon>
      <span>{{ item.title }}</span>
    </template>
    <el-menu-item
      v-for="child in item.children"
      :key="child.path"
      :index="child.path"
      @click="emit('navigate', child.path)"
    >
      <el-icon><component :is="child.icon" /></el-icon>
      <span>{{ child.title }}</span>
    </el-menu-item>
  </el-sub-menu>

  <el-menu-item v-else :index="item.path" @click="emit('navigate', item.path)">
    <el-icon><component :is="item.icon" /></el-icon>
    <template #title>{{ item.title }}</template>
  </el-menu-item>
</template>

<script setup lang="ts">
import type { MenuItem } from '../../types/index'

defineProps<{
  item: MenuItem
}>()

const emit = defineEmits<{
  navigate: [path: string]
}>()
</script>
