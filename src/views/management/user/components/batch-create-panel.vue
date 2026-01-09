<script lang="ts" setup>
import { inject, ref } from 'vue';
import { Message } from '@arco-design/web-vue';
import * as XLSX from 'xlsx';
import { useWindowSize } from '@vueuse/core';
import { uniqBy } from 'lodash';
// import SheetTable from '@/components/sheet-table/index.vue';
import useLoading from '@/composables/loading';
import { type UserModel, type CreateOrUpdateUserModel, createUser } from '@/api/user';

// 提交后通过事件通知父组件（创建用户）
const emits = defineEmits<{
  (event: 'created', data: UserModel[]): void;
}>();

const breakpoints = inject('breakpoints') as any;

// 获取窗口大小
const { height } = useWindowSize();

// 创建面板
const batchCreatePanelVisible = ref<boolean>(false);

// 表单数据（批量）
const batchCreateModel = ref<CreateOrUpdateUserModel[]>([
  {
    username: undefined,
    nickname: undefined,
    // orgId: undefined, // 选择
    orgName: undefined, // 批量时输入
    role: undefined,
    email: undefined,
    phone: undefined,
  },
]);

// 触发 打开批量创建用户面板
const handleOpenBatchCreate = () => {
  batchCreatePanelVisible.value = true;
};

// 暴露方法
defineExpose({
  handleOpenBatchCreate,
});


// 提交 批量创建用户
const { loading, setLoading } = useLoading();
const handleSubmitBatchCreate = async () => {
  const uniqueFiltered = uniqBy(
    batchCreateModel.value.filter(
      (item) => item.username !== '' && item.phone !== ''
    ),
    (item) => item.phone
  );

  if (uniqueFiltered.length === 0) {
    Message.error('输入数据为空，填写数据再提交');
    return false;
  }
  setLoading(true);
  try {
    const { data } = await createUser({ list: uniqueFiltered });

    // 通过事件通知父组件（创建用户）一般直接重新请求一次即可
    emits('created', data.list);

    // data 返回的是创建成功的用户列表
    if (data && data.list.length === uniqueFiltered.length) {
      Message.success(`已新增${data.list.length}个用户`);
      batchCreateModel.value = [];
      return true;
    } else {
      Message.success(
        `已新增${data.list.length}个用户，${
          uniqueFiltered.length - data.list.length
        }个新增失败`
      );
      // 如果有未成功的，将未成功的数据保留显示在表格中
      batchCreateModel.value = data.list.filter(
        (item: CreateOrUpdateUserModel) =>
          data.list.some(
            (it: CreateOrUpdateUserModel) => it.username === item.username
          )
      );
      return false;
    }
  } catch (err: any) {
    console.error(err);
    return false;
  } finally {
    setLoading(false);
  }
};

// onBeforeUpload
// 通过钩子读取文件内容，填入表格
const onBeforeUpload = (file: File) => {
  // 检查文件类型
  const acceptFileTypes = [
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    'application/vnd.ms-excel',
  ];
  if (!acceptFileTypes.includes(file.type)) {
    Message.error('请选择Excel文件（.xlsx或.xls格式）');
    return false;
  }
  return new Promise((resolve, reject) => {
    try {
      const reader = new FileReader();
      reader.readAsArrayBuffer(file);
      reader.onload = (event) => {
        const data = new Uint8Array(event.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const sheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[sheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        const uploadData = (jsonData as any[][]).slice(1).map((item: any[]) => {
          const [
            username,
            nickname,
            verification,
            phone,
            email,
            orgName,
            role,
          ] = item;
          return {
            username: username || '',
            nickname: nickname || '',
            verification: verification || '',
            phone: phone || '',
            email: email || '',
            orgName: orgName || '',
            role: role || '',
          };
        });
        batchCreateModel.value = [...batchCreateModel.value, ...uploadData];
        Message.success(
          `已导入 ${uploadData.length} 条记录，检查无误后点击确定按钮进行提交`
        );
        resolve(false);
      };
    } catch (error: any) {
      reject(error);
    }
  });
};

const handleDownloadTemplate = () => {
  const templateData = [
    ['用户名', '昵称', '手机号', '邮箱', '部门', '角色'],
    ['admin', '管理员', '13800138000', 'admin@example.com', '市局', '管理员'],
  ];

  const worksheet = XLSX.utils.aoa_to_sheet(templateData);
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, '用户信息模板');

  // 设置列宽
  worksheet['!cols'] = [
    { width: 20 }, // 用户名
    { width: 20 }, // 昵称
    { width: 30 }, // 手机号
    { width: 30 }, // 邮箱
    { width: 50 }, // 部门
    { width: 50 }, // 角色
  ];

  XLSX.writeFile(workbook, '用户信息模板.xlsx');
};

// 表格列配置 表头
const createUserColumns = [
  {
    label: '用户名',
    key: 'username',
    required: true, // 必须字段
  },
  {
    label: '昵称',
    key: 'nickname',
    required: true, // 必须字段
  },
  {
    label: '手机号',
    key: 'phone',
    required: true, // 必须字段
  },
  {
    label: '邮箱',
    key: 'email',
    required: true, // 必须字段
  },
  {
    label: '部门',
    key: 'orgName',
    required: true, // 必须字段
  },
  {
    label: '角色',
    key: 'role',
    required: true, // 必须字段
  },
];
</script>

<template>
  <a-modal
    v-model:visible="batchCreatePanelVisible"
    title-align="start"
    title="新增用户"
    :width="1024"
    :fullscreen="breakpoints.smallerOrEqual('lg').value"
    :body-style="{
      padding: '0px',
      height: 'calc(100vh - 113px)',
      overflow: 'hidden',
    }"
  >
    <!-- 批量创建（表格）组件 -->
    <!-- <SheetTable
      v-model="batchCreateModel"
      :columns="createNetizenColumns"
      :col-width="162"
      :height="Number(height) - 113"
      :width="1024"
    /> -->

    <!-- 自定义footer -->
    <template #footer>
      <div class="flex items-center justify-between w-full gap-3">
        <!-- 只利用组件，不执行真正的上传逻辑，前端读取文件内容填入表格 -->
        <a-upload
          action="/"
          accept=".xlsx,.xls"
          :auto-upload="false"
          :show-file-list="false"
          @before-upload="onBeforeUpload"
        >
          <template #upload-button>
            <a-button type="outline"> 文件导入 </a-button>
          </template>
        </a-upload>
        <a-button type="text" @click="handleDownloadTemplate">
          下载模板
        </a-button>

        <!-- 占位挤压 -->
        <div class="flex-auto"></div>

        <!-- 右侧默认按钮 -->
        <a-button @click="batchCreatePanelVisible = false">取消</a-button>
        <a-button @click="batchCreateModel = []">清空</a-button>
        <a-button type="primary" @click="handleSubmitBatchCreate">
          确定
        </a-button>
      </div>
    </template>
  </a-modal>
</template>
