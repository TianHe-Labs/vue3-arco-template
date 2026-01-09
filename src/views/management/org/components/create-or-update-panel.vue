<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue';
import { SelectOption, FormInstance, Message } from '@arco-design/web-vue';
import useLoading from '@/composables/loading';
import {
  type OrgModel,
  type CreateOrUpdateOrgModel,
  createOrg,
  updateOrg,
} from '@/api/org';

// 提交后通过事件通知父组件（更新列表）
const emits = defineEmits<{
  (event: 'created', data: OrgModel): void;
  (event: 'updated', data: OrgModel): void;
}>();

const resetCreateOrUpdateModel = (): CreateOrUpdateOrgModel => {
  return {
    id: undefined,
    orgName: '',
    orgDescription: '',
    parentOrgId: undefined, // 选择
  };
};

// 弹窗
const createOrUpdatePanelVisible = ref<boolean>(false);
// 表单实例
const createOrUpdateFormRef = useTemplateRef<FormInstance>(
  'createOrUpdateFormRef'
);

// 表单数据
const createOrUpdateModel = ref<CreateOrUpdateOrgModel>(
  resetCreateOrUpdateModel()
);

// 打开弹窗 创建/更新 共用弹窗
const handleOpenCreateOrUpdate = (record?: Partial<OrgModel>) => {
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
      const { data } = await updateOrg(createOrUpdateModel.value);

      emits('updated', data);

      Message.success('更新成功');
      // 用于 modal 的 before-ok 事件
      // true 关闭 modal
      return true;
    } else {
      // 创建
      const { data } = await createOrg({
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

// 部门选项
const orgOptions: SelectOption[] = [];
</script>

<template>
  <a-modal
    v-model:visible="createOrUpdatePanelVisible"
    title-align="start"
    :title="!!createOrUpdateModel.id ? '更新部门' : '创建部门'"
    :ok-loading="loading"
    @before-ok="handleSubmitCreateOrUpdate"
  >
    <a-form
      ref="createUpdateOrgFormRef"
      :model="createOrUpdateModel"
      auto-label-width
    >
      <a-form-item
        field="orgName"
        label="部门名称"
        required
        :rules="[
          {
            required: true,
            message: '部门名称不可为空',
          },
        ]"
      >
        <a-input
          v-model="createOrUpdateModel.orgName"
          allow-clear
          placeholder="输入部门名称"
        />
      </a-form-item>

      <a-form-item field="orgDescription" label="部门描述">
        <a-textarea
          v-model="createOrUpdateModel.orgDescription"
          allow-clear
          placeholder="输入部门描述"
        />
      </a-form-item>

      <a-form-item field="parentOrgId" label="上级部门">
        <a-select
          v-model="createOrUpdateModel.parentOrgId"
          allow-clear
          :options="orgOptions"
          placeholder="选择上级部门"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
