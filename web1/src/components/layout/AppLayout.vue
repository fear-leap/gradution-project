<template>
  <el-container class="app-layout">
    <el-aside :width="isCollapsed ? '64px' : '220px'" class="app-aside">
      <SideMenu :collapsed="isCollapsed" />
    </el-aside>
    <el-container class="app-main-container">
      <el-header class="app-header">
        <TopBar :collapsed="isCollapsed" @toggle="isCollapsed = !isCollapsed" />
      </el-header>
      <el-main class="app-main">
        <router-view />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import SideMenu from './SideMenu.vue'
import TopBar from './TopBar.vue'

const isCollapsed = ref(false)
</script>

<style scoped>
.app-layout {
  height: 100vh;
  overflow: hidden;
}

.app-aside {
  transition: width 0.3s;
  overflow: hidden;
  background-color: #304156;
}

.app-main-container {
  flex-direction: column;
  overflow: hidden;
}

.app-header {
  padding: 0;
  height: 60px;
  line-height: 60px;
  background-color: #fff;
  box-shadow: 0 1px 4px rgba(0, 21, 41, 0.08);
}

.app-main {
  overflow-y: auto;
  background-color: #f0f2f5;
}
</style>
