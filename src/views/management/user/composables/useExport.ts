import { h, type Ref } from 'vue';
import saveAs from 'file-saver';
import { Input, Message, Modal } from '@arco-design/web-vue';
import useLoading from '@/composables/loading';
import { dayjs } from '@/utils/format';
import { type QueryUserListReq, exportUserList } from '@/api/user';

export default function useExport(searchParams: Ref<QueryUserListReq>) {
  // 导出
  // 条件与检索相同
  const { loading, setLoading } = useLoading();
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
          setLoading(true);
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
          setLoading(false);
        }
      },
    });
  };

  return {
    loading,
    handleExportData,
  };
}
