import { useAuth } from './useAuth'
import type { RoleType, MenuItem } from '../types/index'

// Route access control mapping
const ROUTE_ROLES: { prefix: string; roles: RoleType[] }[] = [
  { prefix: '/settings/users', roles: ['System_Admin'] },
  { prefix: '/settings/threshold', roles: ['System_Admin', 'Asset_Manager'] },
  { prefix: '/dashboard', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/asset/detail', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
  { prefix: '/asset/repair', roles: ['System_Admin', 'Asset_Manager'] },
  { prefix: '/asset/list', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/workflow/pending', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/workflow/my-applications', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
  { prefix: '/inventory/tasks', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/inventory/diff-report', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/alert/list', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'] },
  { prefix: '/my-assets', roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'] },
]

// Full menu definition with role visibility
const ALL_MENU_ITEMS: MenuItem[] = [
  {
    path: '/dashboard',
    title: '数据看板',
    icon: 'DataBoard',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'],
  },
  {
    path: '/asset/list',
    title: '资产管理',
    icon: 'Box',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'],
  },
  {
    path: '/asset/repair',
    title: '维修管理',
    icon: 'Tools',
    roles: ['System_Admin', 'Asset_Manager'],
  },
  {
    path: '/workflow/pending',
    title: '工作流审批',
    icon: 'Tickets',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'],
  },
  {
    path: '/workflow/my-applications',
    title: '我的申请',
    icon: 'List',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'],
  },
  {
    path: '/inventory/tasks',
    title: '盘点管理',
    icon: 'Finished',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'],
  },
  {
    path: '/alert/list',
    title: '预警管理',
    icon: 'Bell',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager'],
  },
  {
    path: '/my-assets',
    title: '我的资产',
    icon: 'User',
    roles: ['System_Admin', 'Asset_Manager', 'Dept_Manager', 'Employee'],
  },
  {
    path: '/settings',
    title: '系统管理',
    icon: 'Setting',
    roles: ['System_Admin', 'Asset_Manager'],
    children: [
      {
        path: '/settings/users',
        title: '用户管理',
        icon: 'User',
        roles: ['System_Admin'],
      },
      {
        path: '/settings/threshold',
        title: '阈值配置',
        icon: 'Setting',
        roles: ['System_Admin', 'Asset_Manager'],
      },
    ],
  },
]

export function usePermission() {
  const { getRole } = useAuth()

  /**
   * Check if the current user has any of the given roles.
   */
  function hasRole(...roles: RoleType[]): boolean {
    const currentRole = getRole()
    if (!currentRole) return false
    return roles.includes(currentRole)
  }

  /**
   * Return the list of menu items visible to the current user's role.
   * For items with children, only include children the role can see;
   * the parent is included only if it has at least one visible child.
   */
  function getMenuItems(): MenuItem[] {
    const currentRole = getRole()
    if (!currentRole) return []

    const result: MenuItem[] = []

    for (const item of ALL_MENU_ITEMS) {
      if (item.children) {
        const visibleChildren = item.children.filter(child =>
          child.roles.includes(currentRole),
        )
        if (visibleChildren.length > 0) {
          result.push({ ...item, children: visibleChildren })
        }
      } else {
        if (item.roles.includes(currentRole)) {
          result.push(item)
        }
      }
    }

    return result
  }

  /**
   * Check if the current user can access the given route path.
   * Matches by prefix to support dynamic segments like /asset/detail/:id.
   * More specific prefixes are checked first (sorted by length descending).
   */
  function canAccess(routePath: string): boolean {
    const currentRole = getRole()
    if (!currentRole) return false

    const sorted = [...ROUTE_ROLES].sort((a, b) => b.prefix.length - a.prefix.length)

    for (const { prefix, roles } of sorted) {
      if (routePath === prefix || routePath.startsWith(prefix + '/') || routePath.startsWith(prefix)) {
        return roles.includes(currentRole)
      }
    }

    // Unknown routes are not accessible
    return false
  }

  return {
    hasRole,
    getMenuItems,
    canAccess,
  }
}
