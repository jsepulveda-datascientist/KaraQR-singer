import type { LocationQuery, RouteLocationRaw } from 'vue-router'

const loginRoutes = ['login', 'guest-login']

export function sessionRedirect(
  routeName: string | symbol | null | undefined,
  routeQuery: LocationQuery,
  isAuthenticated: boolean
): RouteLocationRaw | undefined {
  if (routeName === 'auth-callback') return

  const isLogin = typeof routeName === 'string' && loginRoutes.includes(routeName)
  const tenant = routeQuery.tenant ?? routeQuery.t
  const query = typeof tenant === 'string' && tenant.trim()
    ? { tenant: tenant.trim() }
    : {}

  if (!isAuthenticated && !isLogin) return { name: 'login', query }
  if (isAuthenticated && isLogin) return { name: 'home', query }
}
