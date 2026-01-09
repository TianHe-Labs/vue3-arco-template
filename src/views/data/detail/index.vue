<script setup lang="ts">
  import { computed } from 'vue';
  import { provideSearch } from '@/views/data/search/composables/search';
  import Breadcrumb from '@/components/breadcrumb/index.vue';
  import BasicInfo from './components/basic-info.vue';

  const props = defineProps<{
    id: string;
  }>();

  // 复用检索逻辑，传入 id 查询详情
  // 较少API接口
  provideSearch(computed(() => ({ id: props.id })));
</script>

<template>
  <div class="h-full flex flex-col gap-4 p-4">
    <Breadcrumb :items="['menu.data', 'menu.data.detail']" />

    <!-- 基本信息 -->
    <BasicInfo />
  </div>
</template>
