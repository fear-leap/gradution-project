<template>
  <div class="dashboard-page">
    <!-- 统计卡片 -->
    <el-row :gutter="16" class="stats-row">
      <el-col :span="6" v-for="card in statCards" :key="card.key">
        <el-card shadow="hover">
          <el-statistic :title="card.title" :value="summary ? summary[card.key] : 0" />
        </el-card>
      </el-col>
    </el-row>

    <!-- 错误提示 -->
    <el-alert
      v-if="hasError"
      title="数据加载失败"
      type="error"
      :closable="false"
      style="margin-top: 16px"
    >
      <template #default>
        <span>数据加载失败，</span>
        <el-button type="primary" link @click="loadAll">重试</el-button>
      </template>
    </el-alert>

    <!-- 图表区域 -->
    <el-row :gutter="16" style="margin-top: 16px">
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>各部门资产总值</template>
          <div ref="barChartRef" style="height: 320px" />
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card shadow="hover">
          <template #header>各类别资产分布</template>
          <div ref="pieChartRef" style="height: 320px" />
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, onUnmounted, nextTick } from 'vue'
import * as echarts from 'echarts'
import { getSummary, getAssetValueByDept, getAssetDistributionByCategory } from '../../api/dashboard'
import type { DashboardSummary, DeptValue, CategoryDistribution } from '../../types/index'

const summary = ref<DashboardSummary | null>(null)
const hasError = ref(false)

const barChartRef = ref<HTMLElement | null>(null)
const pieChartRef = ref<HTMLElement | null>(null)

let barChart: echarts.ECharts | null = null
let pieChart: echarts.ECharts | null = null

const statCards: { title: string; key: keyof DashboardSummary }[] = [
  { title: '资产总数', key: 'totalAssets' },
  { title: '在用', key: 'inUseAssets' },
  { title: '闲置', key: 'idleAssets' },
  { title: '维修中', key: 'repairingAssets' },
]

function initBarChart(data: DeptValue[]) {
  if (!barChartRef.value) return
  if (!barChart) {
    barChart = echarts.init(barChartRef.value)
  }
  barChart.setOption({
    tooltip: { trigger: 'axis' },
    xAxis: {
      type: 'category',
      data: data.map((d) => d.departmentName),
      axisLabel: { rotate: 30 },
    },
    yAxis: { type: 'value' },
    series: [
      {
        type: 'bar',
        data: data.map((d) => d.totalValue),
        itemStyle: { color: '#409EFF' },
      },
    ],
  })
}

function initPieChart(data: CategoryDistribution[]) {
  if (!pieChartRef.value) return
  if (!pieChart) {
    pieChart = echarts.init(pieChartRef.value)
  }
  pieChart.setOption({
    tooltip: { trigger: 'item' },
    legend: { orient: 'vertical', left: 'left' },
    series: [
      {
        type: 'pie',
        radius: '60%',
        data: data.map((d) => ({ name: d.categoryName, value: d.assetCount })),
        emphasis: {
          itemStyle: { shadowBlur: 10, shadowOffsetX: 0, shadowColor: 'rgba(0,0,0,0.5)' },
        },
      },
    ],
  })
}

async function loadAll() {
  hasError.value = false
  try {
    const [summaryData, deptData, categoryData] = await Promise.all([
      getSummary(),
      getAssetValueByDept(),
      getAssetDistributionByCategory(),
    ])
    summary.value = summaryData
    initBarChart(deptData)
    initPieChart(categoryData)
  } catch {
    hasError.value = true
  }
}

function handleResize() {
  barChart?.resize()
  pieChart?.resize()
}

onMounted(() => {
  nextTick(() => loadAll())
  window.addEventListener('resize', handleResize)
})

onUnmounted(() => {
  window.removeEventListener('resize', handleResize)
  barChart?.dispose()
  pieChart?.dispose()
})
</script>

<style scoped>
.dashboard-page {
  padding: 16px;
}
.stats-row .el-card {
  text-align: center;
}
</style>
