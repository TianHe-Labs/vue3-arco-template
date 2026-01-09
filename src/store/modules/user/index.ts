import { defineStore } from 'pinia';
import type { UserState } from './types';

const useUserStore = defineStore('user', {
  // 根据具体业务场景，可以扩展字段
  state: (): UserState => ({
    id: '',
    username: '',
    nickname: '',

    orgId: undefined,
    orgName: undefined,
    org: undefined,

    role: undefined,
    // roles: [],

    status: undefined,

    email: 'admin@example.cn',
    phone: '17000000000',

    accessToken: '',
    refreshToken: '',
  }),

  getters: {
    userInfo(state: UserState): UserState {
      return { ...state };
    },
  },

  actions: {
    // 更新
    setUserInfo(partial: Partial<UserState>) {
      this.$patch(partial);
    },

    // 重置
    resetUserInfo() {
      this.$reset();
    },
  },
  // 自动持久化
  persist: {
    key: '__th_ls_usr__',
    pick: ['accessToken', 'refreshToken'],
  },
});

export default useUserStore;
