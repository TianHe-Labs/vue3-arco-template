<script lang="ts" setup>
import { computed, inject } from 'vue';
import { useAppStore } from '@/store';
import Menu from '@/components/menu/index.vue';
import ToolMenu from '@/components/tool-menu/index.vue';

const breakpoints = inject('breakpoints') as any;

const appName = import.meta.env.VITE_APP_NAME || '';

const appStore = useAppStore();

// 导航菜单
const topMenu = computed(() => appStore.topMenu && appStore.menu);
</script>

<template>
  <div class="h-full flex justify-between px-4 navbar">
    <!-- 导航栏：左侧 -->
    <div class="flex gap-2 items-center left-side">
      <!-- <img alt="logo" src="~@/assets/logo.svg?url" width="24" /> -->
      <a-typography-text
        bold
        :style="{
          fontSize: '28px',
          fontFamily: 'YouSheBiaoTiHei',
          color: 'rgba(var(--primary-7))',
        }"
      >
        {{ appName }}
      </a-typography-text>
    </div>
    <!-- 导航栏：菜单 -->
    <template v-if="breakpoints.greater('md').value">
      <Menu v-if="topMenu" mode="horizontal" class="flex-1 center-side" />
      <!-- 导航栏：工具菜单 -->
      <ToolMenu class="right-side" />
    </template>
  </div>
</template>

<style lang="less" scoped>
.navbar {
  // background-color: transparent;
  background-color: var(--color-bg-2);
  border-bottom: 1px solid var(--color-border);
}
</style>
