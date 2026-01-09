<script setup lang="ts">
  import Filter from './components/filter.vue';
  import Table from './components/table.vue';
  import { provideSearch } from './composables/search';

  // 查询
  provideSearch();
</script>

<template>
  <div class="h-full flex flex-col gap-4 p-4">
    <!-- 面包屑导航 -->
    <Breadcrumb :items="['menu.management', 'menu.management.org']" />

    <!-- 筛选表单 -->
    <Filter />

    <!-- 结果列表 -->
    <Table />
  </div>
</template>
