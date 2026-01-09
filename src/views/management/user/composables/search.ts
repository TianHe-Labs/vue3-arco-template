import {
  type Ref,
  provide,
  inject,
  ref,
  computed,
  useTemplateRef,
  reactive,
  h,
} from 'vue';
import { type FormInstance, Input, Message, Modal } from '@arco-design/web-vue';
import { useRoute, useRouter } from 'vue-router';
import NProgress from 'nprogress';
import { isEmpty, isObject, omitBy, pick } from 'lodash';
import saveAs from 'file-saver';
// import { useTimeoutPoll } from '@vueuse/core';
import useLoading from '@/composables/loading';
import {
  type UserModel,
  type QueryUserListReq,
  queryUserList,
  exportUserList,
  deleteUser,
} from '@/api/user';
import { dayjs } from '@/utils/format';
import type { FuzzyParams, PageParams, SelectionState } from '@/global';

interface MetaData {
  total: number;
  page?: number;
  pageSize?: number;
}

interface SearchState {
  loading: Ref<boolean>;
  // 分页参数
  pageParams: Ref<PageParams>;
  // 检索参数表单实例，用于手动触发校验
  searchFormRef: Ref<FormInstance>;
  // 精确检索参数（选项组件）
  exactParams: Ref<QueryUserListReq>;
  // 模糊检索参数（输入组件）
  fuzzyKeys: string[];
  fuzzyParams: Ref<FuzzyParams>;
  // 合并处理后的检索参数（exactParams + fuzzyParams）
  searchParams: Ref<QueryUserListReq>;
  // 检索结果
  renderMeta: MetaData; // 检索结果元数据，如统计信息
  renderData: Ref<UserModel[]>; // 检索结果列表
  // 检索请求
  fetchData: (opts?: any) => Promise<void>;
  // 检索参数/分页参数改变时，重新请求
  handleRefetchData: (opts?: any) => Promise<void>;
  // 重置检索参数
  handleResetSearchParams: (keys?: string[]) => void;
  // 导出
  handleExportData: () => void;
  // 列表显示勾选（列表中 序号列 # / 勾选框 切换）
  selectionState: SelectionState;
  toggleSelection: (visible?: boolean) => void;
  handleSubmitDelete: (ids?: UserModel['id'][]) => Promise<void>;
  handleBatchDelete: () => Promise<void>;
}

const symbol = Symbol('SEARCH');

// 用于设置分页参数
const resetPageParams = (opts?: any): PageParams => {
  return {
    page: opts?.page || 1,
    pageSize: opts?.pageSize || 20,
  };
};

// 用于指定属性的模糊检索
const fuzzyKeys = ['username', 'nickname', 'email', 'phone'];

const resetFuzzyParams = (): FuzzyParams => {
  return {
    fuzzyText: '', // 匹配的具体值
    fuzzyKeys, // 匹配哪些属性
  };
};

// 用于指定属性的精确检索
const resetExactParams = (keys?: string[]): QueryUserListReq => {
  const defaultModel = {
    username: undefined,
    nickname: undefined,
    email: undefined,
    phone: undefined,
    role: undefined,
    // roles: undefined,
    orgId: undefined,
    status: undefined,
  };

  if (keys && keys.length) {
    return pick(defaultModel, keys);
  }
  return defaultModel;
};

export function provideSearch(): SearchState {
  const { loading, setLoading } = useLoading();

  // 分页参数
  const route = useRoute();
  const router = useRouter();
  const pageParams = ref<PageParams>(
    resetPageParams({
      page: Number(route.query?.page),
      pageSize: Number(route.query?.pageSize),
    })
  );

  // 检索表单
  const searchFormRef = useTemplateRef<FormInstance>('searchFormRef');
  // 精确筛选参数
  const exactParams = ref<QueryUserListReq>(resetExactParams());
  // 模糊检索参数（多属性匹配）
  const fuzzyParams = ref<FuzzyParams>(resetFuzzyParams());

  // 处理后的检索参数
  const searchParams = computed(() => {
    return {
      // 过滤掉空值参数，剔除0, '', null, undefined / '',[]
      ...omitBy(
        exactParams.value,
        (value) => !value || (isObject(value) && isEmpty(value))
      ),
      // 处理合并全文检索参数
      ...(fuzzyParams.value.fuzzyText
        ? fuzzyParams.value.fuzzyKeys.reduce((obj: any, key) => {
            obj[key] = [fuzzyParams.value.fuzzyText];
            return obj;
          }, {})
        : {}),
    };
  });

  // 检索结果
  const renderMeta = reactive<MetaData>({
    total: 0,
  });
  const renderData = ref<UserModel[]>([]);

  const fetchData = async (opts?: any) => {
    // 必要的表单校验
    const errors = await searchFormRef.value?.validate();
    if (errors && Object.keys(errors).length > 0) {
      return;
    }

    // 控制是否显示加载状态
    // 适用于需要轮询时，不显示加载状态
    if (!opts?.hideLoading) {
      setLoading(true);
    }

    try {
      const { data } = await queryUserList(
        searchParams.value,
        pageParams.value
      );
      renderData.value = data?.list || [];
      renderMeta.total = data?.total || 0;

      // 将分页持久化到地址栏中，防止刷新页面丢失分页，影响用户体验
      // 如果一个页面中有多个分页，可以不需要在地址栏中持久化，避免相互干扰
      const url = router.resolve({
        query: {
          ...route.query,
          ...pageParams.value,
        },
      }).href;
      // 不用 router.push({ query: xxx })，因为会刷新整个页面，影响用户体验
      window.history.pushState({}, '', url);
    } catch (err: any) {
      Message.error(err?.message);
    } finally {
      setLoading(false);
    }
  };

  fetchData();

  // 轮询
  // useTimeoutPoll(() => fetchData({ hideLoading: true }), 5000);

  // 检索参数/分页参数改变时，重新请求（重置分页参数）
  const handleRefetchData = async (opts?: any) => {
    pageParams.value = resetPageParams(opts);
    fetchData();
  };

  // 重置检索条件表单
  const handleResetSearchParams = (keys?: string[]) => {
    exactParams.value = {
      ...exactParams.value,
      ...resetExactParams(keys),
    };
    if (!keys || !keys?.length) {
      fuzzyParams.value = resetFuzzyParams();
    }
    // 根据实际情况决定是否在重置检索条件后重新请求
    handleRefetchData();
  };

  // 导出
  const handleExportData = () => {
    // 水印信息输入框的值
    let watermarkText = '';

    Modal.confirm({
      title: '导出',
      titleAlign: 'start',
      content: () =>
        h(Input, {
          placeholder: '添加水印信息，缺省默认不设置',
          onChange: (value: string) => {
            watermarkText = value;
          },
        }),
      okText: '确定',
      cancelText: '取消',
      onOk: async () => {
        try {
          NProgress.start();
          const resp = await exportUserList(searchParams.value);
          // 创建下载链接
          const blob = new Blob([resp.data], {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          });
          // 保存文件
          saveAs(blob, `用户数据导出_${dayjs().format('YYYYMMDDHHmmss')}.xlsx`);
        } catch (err: any) {
          Message.error(err?.message);
        } finally {
          NProgress.done();
        }
      },
    });
  };

  // 列表显示勾选（列表中 序号列 # / 勾选框 切换）
  // 用于批量操作
  const selectionState = reactive<SelectionState>({
    visible: false,
    checked: [],
  });

  const toggleSelection = (visible?: boolean) => {
    selectionState.checked = [];
    selectionState.visible = visible ?? !selectionState.visible;
  };

  // 删除用户 单个 或 批量
  const handleSubmitDelete = async (ids?: UserModel['id'][]) => {
    if (!ids || ids.length === 0) {
      Message.warning('选择要删除的用户');
      return;
    }
    // 弹窗确认
    Modal.confirm({
      title: '警告',
      titleAlign: 'start',
      content: '确认删除用户？',
      onOk: async () => {
        try {
          const { data } = await deleteUser({ ids });

          if (data && data.ids.length === ids.length) {
            Message.success(`已删除${ids.length}个用户`);
          } else {
            Message.success(
              `已删除${data?.ids?.length}个用户，${
                ids.length - (data?.ids?.length || 0)
              }个删除失败`
            );
          }
          toggleSelection(false);
          fetchData({ hideLoading: true });
        } catch (err: any) {
          Message.error(err?.message);
        }
      },
    });
  };

  // 当调用不传入参数时，用 $event 来捕获事件，防止影响真正的参数
  const handleBatchDelete = async () => {
    if (selectionState.visible) {
      // 如果勾选框显示，则删除
      await handleSubmitDelete(selectionState.checked);
    } else {
      // 如果勾选框隐藏，则显示
      toggleSelection(true);
    }
  };

  const returnState: SearchState = {
    loading,
    pageParams,
    searchFormRef,
    exactParams,
    fuzzyKeys,
    fuzzyParams,
    searchParams,
    renderMeta,
    renderData,

    fetchData,
    handleRefetchData,
    handleResetSearchParams,
    handleExportData,

    selectionState,
    toggleSelection,

    handleSubmitDelete,
    handleBatchDelete,
  };

  provide(symbol, returnState);

  return returnState;
}

export function useSearch(): SearchState {
  return inject(symbol) as SearchState;
}
