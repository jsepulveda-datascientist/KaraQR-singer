export const singerNavigation = {
  home: { title: 'Inicio', caption: 'Página principal', icon: 'home', link: '/' },
  anotarse: { title: 'Anotarse para cantar', caption: 'Únete a la cola de canciones', icon: 'mic', link: '/anotarse' },
  reacciones: { title: 'Reacciones', caption: 'Reacciona a las presentaciones', icon: 'favorite', link: '/reacciones' },
  favoritos: { title: 'Mis Favoritos', caption: 'Gestiona tus temas favoritos', icon: 'favorite', link: '/favoritos' },
  cupones: { title: 'Cupones y Descuentos', caption: 'Ofertas exclusivas', icon: 'local_offer', link: '/cupones' }
}

export const settingsNavigation = { title: 'Configuración', icon: 'settings', link: '/settings' }

const pageIcons = new Map([
  ...Object.entries(singerNavigation).map(([name, page]): [string, string] => [name, page.icon]),
  ['settings', settingsNavigation.icon],
  ['login', 'mic'],
  ['guest-login', 'person_add'],
  ['auth-callback', 'login']
])

export function getPageIcon(routeName: unknown): string | undefined {
  return typeof routeName === 'string' ? pageIcons.get(routeName) : undefined
}
