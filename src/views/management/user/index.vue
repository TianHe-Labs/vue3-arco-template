<script lang="ts" setup>
import Filter from './components/filter.vue';
import Table from './components/table.vue';
import { provideSearch } from './composables/search';

// 查询
provideSearch();
</script>

<template>
  <div class="h-full flex flex-col p-4 gap-4">
    <!-- 面包屑导航 -->
    <Breadcrumb :items="['menu.management', 'menu.management.user']" />

    <!-- 筛选表单 -->
    <Filter />

    <!-- 结果列表 -->
    <Table />
  </div>
</template>

<script lang="ts">
export default {
  name: 'UserManagement',
};
</script>
