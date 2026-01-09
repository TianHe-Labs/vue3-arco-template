<script lang="ts" setup>
import { ref, useTemplateRef } from 'vue';
import { type FormInstance, Message, Modal } from '@arco-design/web-vue';
import { useClipboard } from '@vueuse/core';
import {
  type CreateOrUpdateUserModel,
  type UserModel,
  createUser,
  updateUser,
} from '@/api/user';
import { useEnumOptions } from '@/composables/enum-option';
import useLoading from '@/composables/loading';
import { isPhone } from '@/utils/is';

// 提交后通过事件通知父组件（更新列表）
const emits = defineEmits<{
  (event: 'created', data: UserModel): void;
  (event: 'updated', data: UserModel): void;
}>();

// 重置表单数据
const resetCreateOrUpdateModel = (): CreateOrUpdateUserModel => {
  return {
    id: undefined,
    username: undefined,
    nickname: undefined,
    orgId: undefined, // 选择
    role: undefined, // 选择
    // roles: [USERROLE.ADMIN, USERROLE.COMMON],
    email: undefined, // 输入
    phone: undefined, // 输入
    status: undefined, // 选择
  };
};

//  创建/更新（单个） 共用弹窗
const createOrUpdatePanelVisible = ref<boolean>(false);
// 表单实例
const createOrUpdateFormRef = useTemplateRef<FormInstance>(
  'createOrUpdateFormRef'
);
// 表单数据
const createOrUpdateModel = ref<CreateOrUpdateUserModel>(
  resetCreateOrUpdateModel()
);

// 打开弹窗 创建/更新 共用弹窗
// 用 event 占据第一个参数，调用时不传 record 参数（创建），可以不用加括号
const handleOpenCreateOrUpdate = (record?: Partial<UserModel>) => {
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

// 提交 创建/更新（单个）
const { loading, setLoading } = useLoading();
const handleSubmitCreateOrUpdate = async () => {
  // 必要的表单校验
  const errors = await createOrUpdateFormRef.value?.validate();
  if (errors && Object.keys(errors).length > 0) {
    return false;
  }
  setLoading(true);
  try {
    // 根据 createOrUpdateModel.value?.id
    // 来判断是创建还是更新
    if (createOrUpdateModel.value?.id) {
      const { data } = await updateUser(createOrUpdateModel.value);

      emits('updated', data);

      Message.success('更新成功');
      // 用于 modal 的 before-ok 事件
      // true 关闭 modal
      return true;
    } else {
      const { data } = await createUser({
        list: [createOrUpdateModel.value],
      });

      // 返回的是创建成功的用户列表
      if (!data || data.list.length === 0) {
        Message.error('创建失败');
        return false;
      }

      emits('created', data.list[0]);

      // 弹窗显示新用户及其密码（规则）
      const content = `用户名：${createOrUpdateModel.value.username}  密码：123456`;
      Modal.info({
        title: '提示',
        titleAlign: 'start',
        content,
        okText: '复制',
        hideCancel: true,
        onBeforeOk: () => {
          const { isSupported, copy } = useClipboard();
          try {
            if (isSupported.value) {
              copy(content);
              Message.success('已复制到剪切板');
              return true;
            }
            Message.warning('浏览器不支持，须手动复制到剪切板');
            return false;
          } catch (err: any) {
            // 使用ID来避免出现多个消息提示
            Message.error({
              id: 'error-message',
              content: err?.message,
            });
            return false;
          }
        },
      });
      // 用于 modal 的 before-ok 事件
      // true 关闭 modal
      return true;
    }
  } catch (err: any) {
    Message.error(err?.message);
    // 用于 modal 的 before-ok 事件
    // true 关闭 modal
    return false;
  } finally {
    setLoading(false);
  }
};

// 选项
const {
  loading: optionLoading,
  roleOptions,
  orgOptions,
  handleLoadOrgOptions,
} = useEnumOptions();
</script>

<template>
  <a-modal
    v-model:visible="createOrUpdatePanelVisible"
    title-align="start"
    :title="!!createOrUpdateModel.id ? '更新用户' : '创建用户'"
    :ok-loading="loading"
    @before-ok="handleSubmitCreateOrUpdate"
  >
    <a-form
      ref="createOrUpdateFormRef"
      :model="createOrUpdateModel"
      auto-label-width
    >
      <a-form-item
        field="username"
        label="用户名"
        required
        :rules="[
          {
            required: true,
            message: '用户名不可为空',
          },
        ]"
      >
        <a-input
          v-model="createOrUpdateModel.username"
          allow-clear
          placeholder="输入用户名"
        />
      </a-form-item>
      <a-form-item field="nickname" label="用户昵称">
        <a-input
          v-model="createOrUpdateModel.nickname"
          allow-clear
          placeholder="输入用户昵称"
        />
      </a-form-item>
      <a-form-item field="orgId" label="所属部门">
        <a-select
          v-model="createOrUpdateModel.orgId"
          :options="orgOptions"
          :loading="optionLoading"
          allow-clear
          placeholder="选择所属部门"
          @popup-visible-change="
            (visible: boolean) => visible && handleLoadOrgOptions()
          "
          @change="handleLoadOrgOptions"
          @input-value-change="handleLoadOrgOptions"
          @search="handleLoadOrgOptions"
        />
        <!-- 打开时加载部门选项 -->
        <!-- 输入值改变时加载部门选项 -->
        <!-- 搜索时加载部门选项 -->
      </a-form-item>
      <a-form-item field="role" label="角色权限">
        <a-select
          v-model="createOrUpdateModel.role"
          :options="roleOptions"
          allow-clear
          placeholder="选择角色权限"
        />
      </a-form-item>
      <!-- 如果是roles -->
      <!-- <a-form-item field="roles" label="角色权限">
        <a-select
          v-model="editUserModel.roles"
          :options="roleOptions"
          multiple
          allow-clear
          placeholder="选择角色权限"
        />
      </a-form-item> -->
      <a-form-item
        field="phone"
        label="手机号码"
        :rules="[
          {
            validator: (phone: string, callback: any) => {
              if (phone && !isPhone(phone)) {
                callback('手机号码格式不正确');
              }
            },
          },
        ]"
      >
        <a-input
          v-model="createOrUpdateModel.phone"
          allow-clear
          placeholder="输入手机号码"
        />
      </a-form-item>
      <a-form-item
        field="email"
        label="电子邮箱"
        :rules="[
          {
            type: 'email',
            message: '电子邮箱格式不正确',
          },
          // {
          //   validator: (email, callback) => {
          //     if (email && !isEmail(email)) {
          //       callback('电子邮箱格式不正确');
          //     }
          //   },
          // },
        ]"
      >
        <a-input
          v-model="createOrUpdateModel.email"
          allow-clear
          placeholder="输入电子邮箱"
        />
      </a-form-item>
    </a-form>
  </a-modal>
</template>
