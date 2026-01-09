<script lang="ts" setup>
import { computed, inject } from 'vue';
import { useDark, useToggle } from '@vueuse/core';
import { useAppStore } from '@/store';
import { useFeedback } from '@/components/feedback-panel/composables/feedback';

const appStore = useAppStore();

// 主题
const theme = computed(() => {
  return appStore.theme;
});
const isDark = useDark({
  selector: 'body',
  attribute: 'arco-theme',
  valueDark: 'dark',
  valueLight: 'light',
  storageKey: 'arco-theme',
  onChanged(dark: boolean) {
    appStore.toggleTheme(dark);
  },
});
const toggleTheme = useToggle(isDark);

// 反馈
const { toggleFeedbackPanel } = useFeedback();

const toggleDrawerMenu = inject('toggleDrawerMenu') as () => void;
</script>

<template>
  <teleport to="body">
    <div
      class="fixed left-1/2 transform -translate-x-1/2 bottom-16 flex items-center gap-4 z-99"
    >
      <a-button
        size="large"
        shape="circle"
        class="!float-button"
        @click="toggleFeedbackPanel()"
      >
        <template #icon>
          <icon-customer-service size="large" />
        </template>
      </a-button>

      <a-button
        size="large"
        shape="round"
        class="!float-button font-medium"
        @click="toggleDrawerMenu"
      >
        <template #icon>
          <icon-common />
        </template>
        导航设置
      </a-button>

      <a-button
        size="large"
        shape="circle"
        class="!float-button"
        @click="toggleTheme()"
      >
        <template #icon>
          <icon-moon-fill v-if="theme === 'dark'" size="large" />
          <icon-sun-fill v-else size="large" />
        </template>
      </a-button>
    </div>
  </teleport>
</template>
