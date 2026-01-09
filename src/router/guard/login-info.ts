import type { Router, LocationQueryRaw } from 'vue-router';
import NProgress from 'nprogress'; // progress bar
import { useUserStore } from '@/store';
import { DEFAULT_ROUTE_NAME } from '@/router/constants';
import { queryUserInfo } from '@/api/account';
import { USERROLE } from '@/api/user';

export default function setupUserLoginInfoGuard(router: Router) {
  router.beforeEach(async (to, _from, next) => {
    NProgress.start();
    const userStore = useUserStore();
    if (userStore.accessToken) {
      if (userStore.role) {
        // 如果是roles
        // userStore.roles && userStore.roles.length > 0
        if (to.name === 'Login') next({ name: DEFAULT_ROUTE_NAME });
        else next();
      } else {
        try {
          const { data } = await queryUserInfo();
          const cleanedData = {
            role: USERROLE.ADMIN,
            // roles: [USERROLE.ADMIN, USERROLE.COMMON],
            ...data,
          };
          userStore.setUserInfo(cleanedData);
          next();
        } catch (error: any) {
          if (error?.isAxiosError) {
            // axios 拦截统一处理了返回结果
            // 如果该接口 404，则认为是单用户系统，没有用户信息
            userStore.setUserInfo({ role: USERROLE.ADMIN });
            // roles: [USERROLE.ADMIN, USERROLE.COMMON],
            next();
          } else {
            userStore.resetUserInfo();
            next({
              name: 'Login',
              query: {
                redirect: to.path,
                // redirect: to.name,
                // ...to.params,
                ...to.query,
              } as LocationQueryRaw,
            });
          }
        }
      }
    } else {
      if (to.name === 'Login') {
        next();
      }
      next({
        name: 'Login',
        query: {
          redirect: to.path,
          // redirect: to.name,
          // ...to.params,
          ...to.query,
        } as LocationQueryRaw,
      });
    }
  });
}
