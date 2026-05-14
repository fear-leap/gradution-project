<template>
  <div class="forbidden-page">
    <h1>403</h1>
    <p>抱歉，您没有权限访问该页面。</p>
    <el-button type="primary" @click="$router.back()">返回上一页</el-button>
  </div>
</template>

<script setup lang="ts">
</script>

<style scoped>
.forbidden-page {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100vh;
  gap: 16px;
}

.forbidden-page h1 {
  font-size: 96px;
  color: #909399;
  margin: 0;
}

.forbidden-page p {
  font-size: 18px;
  color: #606266;
}
</style>
