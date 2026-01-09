<script lang="ts" setup>
import { computed, useTemplateRef, inject } from 'vue';
import { TableColumnData } from '@arco-design/web-vue';
// import { dayjs } from '@/utils/format';
import { useSearch } from '../composables/search';
import CreateOrUpdatePanel from './create-or-update-panel.vue';
import BatchCreatePanel from './batch-create-panel.vue';

interface Props {
  title?: string;
  showOperations?: boolean; // 是否显示操作列、批量操作等
}

const props = withDefaults(defineProps<Props>(), {
  showOperations: true,
});

// 搜索
const {
  loading,
  pageParams,
  renderMeta,
  renderData,
  fetchData,
  handleRefetchData,
  selectionState,
  toggleSelection,
  handleSubmitDelete,
  handleBatchDelete,
} = useSearch();

// 创建或更新（单个）
const createOrUpdatePanelRef = useTemplateRef('createOrUpdatePanelRef');

// 创建（批量）
const batchCreatePanelRef = useTemplateRef('batchCreatePanelRef');

// 表格分页
const breakpoints = inject('breakpoints') as any;

const renderColumns = computed<TableColumnData[]>(() => [
  ...(selectionState.visible
    ? []
    : [
        {
          title: '#',
          dataIndex: 'index',
          slotName: 'index',
          align: 'center',
          fixed: 'left',
          width: 50,
        },
      ]),
  {
    title: '名称',
    dataIndex: 'name',
    slotName: 'name',
    fixed: 'left',
    headerCellClass: 'whitespace-nowrap',
  },
  {
    title: '描述',
    dataIndex: 'description',
    slotName: 'description',
    headerCellClass: 'whitespace-nowrap',
  },
  {
    title: '标签',
    dataIndex: 'tags',
    slotName: 'tags',
    headerCellClass: 'whitespace-nowrap',
  },
  {
    title: '操作',
    dataIndex: 'operations',
    slotName: 'operations',
    fixed: 'right',
    width: props.showOperations ? 160 : 80,
    headerCellClass: 'whitespace-nowrap',
  },
]);
</script>

<template>
  <a-card
    :header-style="{
      padding: '16px 16px 0',
      borderBottom: 'none',
    }"
  >
    <template #title>
      <div class="flex items-center gap-2">
        <!-- <a-typography-text v-if="title">
          {{ title }}
        </a-typography-text> -->

        <span class="arco-pagination-total">
          {{ $t('pagination.total', [renderMeta.total]) }}
        </span>
        <!-- 占位 -->
        <div flex="auto"></div>
      </div>
    </template>

    <template v-if="showOperations" #extra>
      <div class="flex gap-3">
        <!-- 删除 -->
        <a-button
          v-if="selectionState.visible"
          size="small"
          class="!px-3"
          @click="toggleSelection(false)"
          >取消操作</a-button
        >
        <!-- 起始状态 -->
        <a-button
          :type="selectionState.visible ? 'primary' : 'outline'"
          status="danger"
          size="small"
          class="!px-3"
          @click="handleBatchDelete"
        >
          <template #icon>
            <icon-delete />
          </template>
          批量删除
        </a-button>

        <!-- 创建 -->
        <a-button-group size="small" type="outline">
          <!-- 创建（单个） -->
          <a-button
            type="outline"
            size="small"
            class="!px-3"
            @click="createOrUpdatePanelRef?.handleOpenCreateOrUpdate()"
          >
            <template #icon>
              <icon-user-add />
            </template>
            创建
          </a-button>
          <!-- 批量创建 -->
          <a-dropdown position="br">
            <a-button>
              <template #icon>
                <icon-menu />
              </template>
            </a-button>
            <template #content>
              <a-doption @click="batchCreatePanelRef?.handleOpenBatchCreate">
                批量创建
              </a-doption>
            </template>
          </a-dropdown>
        </a-button-group>

        <!-- 可以根据需要自行调整事件响应逻辑，例如前端更新列表，不再重复请求数据；此处默认直接刷新列表数据 -->

        <!-- 创建或更新（单个）面板 -->
        <CreateOrUpdatePanel
          ref="createOrUpdatePanelRef"
          @created="fetchData({ hideLoading: true })"
          @updated="fetchData({ hideLoading: true })"
        />

        <!-- 批量创建面板 -->
        <BatchCreatePanel
          ref="batchCreatePanelRef"
          @created="fetchData({ hideLoading: true })"
        />
      </div>
    </template>
    <a-table
      v-model:selected-keys="selectionState.checked"
      row-key="id"
      :loading="loading"
      :bordered="false"
      :columns="renderColumns"
      :data="renderData"
      :pagination="{
        current: pageParams.page,
        pageSize: pageParams.pageSize,
        total: renderMeta.total,
        size: 'small' as any,
        simple: breakpoints.smallerOrEqual('md').value,
        showPageSize: breakpoints.greater('md').value,
        showTotal: true,
        hideOnSinglePage: true,
        bufferSize: 1,
      }"
      :row-selection="
        selectionState.visible
          ? { type: 'checkbox', showCheckedAll: true, onlyCurrent: false }
          : undefined
      "
      :scroll="{ x: 'max-content' }"
      filter-icon-align-left
      @page-change="(page: number) => handleRefetchData({ page })"
      @page-size-change="(pageSize: number) => handleRefetchData({ pageSize })"
    >
      <!-- 序号 + (pagination.page - 1) * pagination.pageSize -->
      <template #index="{ rowIndex }">
        <span class="font-number font-bold italic opacity-40">
          {{ rowIndex + 1 }}
        </span>
      </template>

      <!-- 部门 -->
      <template #orgName="{ record }">
        <!-- <a-tag :color="$t(`orgLevel.color.${record.orgLevel?.toLowerCase()}`)">
          {{ $t(`orgLevel.text.${record.orgLevel?.toLowerCase()}`) }}
        </a-tag> -->
        <a-typography-text class="ml-2">
          {{ record?.orgName }}
        </a-typography-text>
      </template>

      <!-- 上级部门 -->
      <template #parentOrgId="{ record }">
        {{ record.parentOrg?.orgName }}
      </template>

      <!-- 操作 -->
      <template #operations="{ record }">
        <!-- 按钮较多时，根据操作使用频率 分行显示 详情等 操作放一行 -->
        <router-link
          :to="{ name: 'XxxxDetail', params: { id: record.id } }"
          target="_blank"
        >
          <a-button size="small" type="text" class="!px-2">
            <template #icon>
              <icon-launch />
            </template>
            详情
          </a-button>
        </router-link>
        <div v-if="showOperations" class="flex items-center">
          <a-button
            size="small"
            type="text"
            status="warning"
            class="!px-2"
            @click="createOrUpdatePanelRef?.handleOpenCreateOrUpdate(record)"
          >
            <template #icon>
              <icon-edit />
            </template>
            修改
          </a-button>
          <a-button
            status="danger"
            type="text"
            size="small"
            class="!px-2"
            @click="handleSubmitDelete([record.id])"
          >
            <template #icon>
              <icon-delete />
            </template>
            删除
          </a-button>
        </div>
      </template>
    </a-table>
  </a-card>
</template>
