import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'
import type { RoleType } from '../types/index'

declare module 'vue-router' {
  interface RouteMeta {
    roles?: RoleType[]
  }
}

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    component: () => import('../views/login/LoginPage.vue'),
  },
  {
    path: '/403',
    component: () => import('../views/error/ForbiddenPage.vue'),
  },
  {
    path: '/',
    component: () => import('../components/layout/AppLayout.vue'),
    children: [
      {
        path: 'dashboard',
        component: () => import('../views/dashboard/DashboardPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'asset/list',
        component: () => import('../views/asset/AssetListPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'asset/repair',
        component: () => import('../views/asset/RepairAssetsPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager'] },
      },
      {
        path: 'asset/detail/:id',
        component: () => import('../views/asset/AssetDetailPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
      },
      {
        path: 'workflow/pending',
        component: () => import('../views/workflow/PendingTasksPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'workflow/my-applications',
        component: () => import('../views/workflow/MyApplicationsPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
      },
      {
        path: 'inventory/tasks',
        component: () => import('../views/inventory/InventoryTaskPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'inventory/diff-report/:taskId',
        component: () => import('../views/inventory/DiffReportPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'alert/list',
        component: () => import('../views/alert/AlertListPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
      },
      {
        path: 'my-assets',
        component: () => import('../views/my-assets/MyAssetsPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
      },
      {
        path: 'settings/users',
        component: () => import('../views/settings/UserManagementPage.vue'),
        meta: { roles: ['System_Admin'] },
      },
      {
        path: 'settings/threshold',
        component: () => import('../views/settings/ThresholdConfigPage.vue'),
        meta: { roles: ['System_Admin', 'Asset_Manager'] },
      },
    ],
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

// Public routes that don't require authentication
const PUBLIC_ROUTES = ['/login', '/403']

router.beforeEach((to, _from, next) => {
  const token = sessionStorage.getItem('token')
  const userInfoStr = sessionStorage.getItem('userInfo')

  let roleType: RoleType | null = null
  if (userInfoStr) {
    try {
      roleType = JSON.parse(userInfoStr).roleType ?? null
    } catch {
      roleType = null
    }
  }

  const isPublic = PUBLIC_ROUTES.includes(to.path)

  // 1. No token accessing a protected route → redirect to /login
  if (!token && !isPublic) {
    return next('/login')
  }

  // 2. Has token and accessing /login → redirect based on role
  if (token && to.path === '/login') {
    if (roleType === 'Employee') {
      return next('/my-assets')
    }
    return next('/dashboard')
  }

  // 3. Has token, protected route, role not in meta.roles → redirect /403
  if (token && to.meta.roles && roleType) {
    if (!(to.meta.roles as RoleType[]).includes(roleType)) {
      return next('/403')
    }
  }

  next()
})

export default router
