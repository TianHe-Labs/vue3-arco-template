<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue';
import { type FormInstance, Message } from '@arco-design/web-vue';
import useLoading from '@/composables/loading';
import {
  type XxxxModel,
  type CreateOrUpdateXxxxModel,
  createXxxx,
  updateXxxx,
} from '@/api/xxxx';

// 提交后通过事件通知父组件（更新列表）
const emits = defineEmits<{
  (event: 'created', data: XxxxModel): void;
  (event: 'updated', data: XxxxModel): void;
}>();

const resetCreateOrUpdateModel = (): CreateOrUpdateXxxxModel => {
  return {
    id: undefined,
    name: '',
    description: '',
    tags: undefined, // 选择
  };
};

// 弹窗
const createOrUpdatePanelVisible = ref<boolean>(false);
// 表单实例
const createOrUpdateFormRef = useTemplateRef<FormInstance>(
  'createOrUpdateFormRef'
);

// 表单数据
const createOrUpdateModel = ref<CreateOrUpdateXxxxModel>(
  resetCreateOrUpdateModel()
);

// 打开弹窗 创建/更新 共用弹窗
// 用 event 占据第一个参数
// 在template中使用时，如果不传参数（创建），可以不用加括号
const handleOpenCreateOrUpdate = (record?: Partial<XxxxModel>) => {
  // 重置表单校验状态
  createOrUpdateFormRef.value?.clearValidate();
  // 重置表单数据
  createOrUpdateModel.value = {
    ...resetCreateOrUpdateModel(),
    ...record,
  };
  // 打开弹窗
  createOrUpdatePanelVisible.value = true;
};

// 暴露方法
defineExpose({
  handleOpenCreateOrUpdate,
});

// 提交
const { loading, setLoading } = useLoading();
const handleSubmitCreateOrUpdate = async () => {
  // 必要的表单校验
  const errors = await createOrUpdateFormRef.value?.validate();
  if (errors && Object.keys(errors).length > 0) {
    return false;
  }
  setLoading(true);
  try {
    // 根据 createUpdateUserModel.value?.id
    // 来判断是创建还是更新
    if (createOrUpdateModel.value?.id) {
      const { data } = await updateXxxx(createOrUpdateModel.value);

      emits('updated', data);

      Message.success('更新成功');
      // 用于 modal 的 before-ok 事件
      // true 关闭 modal
      return true;
    } else {
      // 创建
      const { data } = await createXxxx({
        list: [createOrUpdateModel.value],
      });

      // 返回的是创建成功的部门列表
      if (!data || data.list.length === 0) {
        Message.error('创建失败');
        return false;
      }

      emits('created', data.list[0]);

      Message.success('创建成功');

      // 用于 modal 的 before-ok 事件
      // true 关闭 modal
      return true;
    }
  } catch (err: any) {
    Message.error(err?.message);
    return false;
  } finally {
    setLoading(false);
  }
};
</script>

<template>
  <a-modal
    v-model:visible="createOrUpdatePanelVisible"
    title-align="start"
    :title="!!createOrUpdateModel.id ? '更新XXXX' : '创建XXXX'"
    :ok-loading="loading"
    @before-ok="handleSubmitCreateOrUpdate"
  >
    <a-form
      ref="createUpdateFormRef"
      :model="createOrUpdateModel"
      auto-label-width
    >
      <a-form-item
        field="name"
        label="名称"
        required
        :rules="[
          {
            required: true,
            message: '名称不可为空',
          },
        ]"
      >
        <a-input
          v-model="createOrUpdateModel.name"
          allow-clear
          placeholder="输入名称"
        />
      </a-form-item>

      <a-form-item field="description" label="描述">
        <a-textarea
          v-model="createOrUpdateModel.description"
          allow-clear
          placeholder="输入描述"
        />
      </a-form-item>

      <a-form-item field="tags" label="标签">
        <DynamicTag
          v-model="createOrUpdateModel.tags"
          allow-clear
          class="flex"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
