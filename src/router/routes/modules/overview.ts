import { DEFAULT_LAYOUT } from '../base';

export default {
  path: '/overview',
  name: 'Overview',
  redirect: '/overview',
  component: DEFAULT_LAYOUT,
  meta: {
    locale: 'menu.overview',
    icon: 'icon-dashboard',
    requiresAuth: true,
    order: 0,
    hideChildrenInMenu: true,
  },
  children: [
    {
      path: '',
      name: 'Dashboard',
      component: () => import('@/views/overview/index.vue'),
      meta: {
        locale: 'menu.overview.dashboard',
        requiresAuth: true,
        roles: ['*'],
        activeMenu: 'Overview',
      },
    },
  ],
};
