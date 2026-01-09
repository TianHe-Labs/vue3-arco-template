<script lang="ts" setup>
  import { ref } from 'vue';
  import Filter from './components/filter.vue';
  import Table from './components/table.vue';
  import { provideSearch } from './composables/search';

  // 搜索
  provideSearch(ref({}));
</script>

<template>
  <div class="h-full flex flex-col gap-4 p-4">
    <!-- 面包屑，保持这种最简洁高效的写法 -->
    <!-- 不要通过复杂的路由计算，浪费性能，得不偿失 -->
    <Breadcrumb :items="['menu.data.search']" />

    <!-- 过滤 -->
    <Filter />

    <!-- 表格 -->
    <Table />
  </div>
</template>
