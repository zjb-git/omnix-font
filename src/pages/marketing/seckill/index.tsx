import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@umijs/max';
import { Button, DatePicker, Form, Input, Modal, Tag, message } from 'antd';
import dayjs from 'dayjs';
import React, { useRef, useState } from 'react';
import type { SeckillListItem, SeckillListParams, SeckillFormData } from './data.d';
import { querySeckillList, createSeckill, updateSeckill, updateSeckillStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  closed: { color: 'error', text: '已关闭' },
};

const SeckillList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<SeckillListItem | null>(null);
  const [form] = Form.useForm();

  const { mutate: handleCreateOrUpdate } = useMutation({
    mutationFn: (data: SeckillFormData & { id?: string }) => {
      if (data.id) {
        return updateSeckill(data as SeckillFormData & { id: string });
      }
      return createSeckill(data);
    },
    onSuccess: () => {
      messageApi.success(editingRecord ? '编辑成功' : '创建成功');
      actionRef.current?.reload();
      setModalVisible(false);
      setEditingRecord(null);
      form.resetFields();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const { mutate: handleStatusChange } = useMutation({
    mutationFn: updateSeckillStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleClose = (record: SeckillListItem) => {
    Modal.confirm({
      title: '确认关闭',
      content: `确认关闭秒杀活动「${record.activityName}」？`,
      okType: 'danger',
      onOk: () => handleStatusChange({ id: record.id, status: 'closed' }),
    });
  };

  const handleEdit = (record: SeckillListItem) => {
    setEditingRecord(record);
    form.setFieldsValue({
      activityName: record.activityName,
      timeRange: [dayjs(record.startTime), dayjs(record.endTime)],
      remark: record.remark || '',
    });
    setModalVisible(true);
  };

  const handleModalOk = async () => {
    const values = await form.validateFields();
    const [startTime, endTime] = values.timeRange;
    const data: SeckillFormData & { id?: string } = {
      activityName: values.activityName,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      remark: values.remark,
      products: editingRecord?.products || [],
    };
    if (editingRecord) {
      data.id = editingRecord.id;
    }
    handleCreateOrUpdate(data);
  };

  const columns: ProColumns<SeckillListItem>[] = [
    {
      title: '活动名称',
      dataIndex: 'activityName',
      width: 200,
      render: (_, record) => (
        <a onClick={() => navigate(`/marketing/seckill/detail?id=${record.id}`)}>
          {record.activityName}
        </a>
      ),
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
    },
    {
      title: '结束时间',
      dataIndex: 'endTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      valueEnum: Object.fromEntries(
        Object.entries(statusMap).map(([key, val]) => [key, { text: val.text }]),
      ),
      render: (_, record) => {
        const s = statusMap[record.status];
        return <Tag color={s?.color}>{s?.text}</Tag>;
      },
    },
    {
      title: '商品数量',
      dataIndex: 'products',
      width: 100,
      search: false,
      render: (_, record) => record.products.length,
    },
    {
      title: '已售总数',
      dataIndex: 'totalSold',
      width: 100,
      search: false,
    },
    {
      title: '创建时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
      sorter: true,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      fixed: 'right',
      render: (_, record) => [
        <a
          key="detail"
          onClick={() => navigate(`/marketing/seckill/detail?id=${record.id}`)}
        >
          详情
        </a>,
        ['not_started', 'ongoing'].includes(record.status) && (
          <a key="edit" onClick={() => handleEdit(record)}>
            编辑
          </a>
        ),
        ['not_started', 'ongoing'].includes(record.status) && (
          <a
            key="close"
            style={{ color: 'red' }}
            onClick={() => handleClose(record)}
          >
            关闭
          </a>
        ),
      ],
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<SeckillListItem, SeckillListParams>
        headerTitle="秒杀活动列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1200 }}
        search={{ labelWidth: 100 }}
        request={async (params) => {
          const res = await querySeckillList(params);
          return { data: res.data, total: res.total, success: res.success };
        }}
        columns={columns}
        toolBarRender={() => [
          <Button
            key="create"
            type="primary"
            onClick={() => {
              setEditingRecord(null);
              form.resetFields();
              setModalVisible(true);
            }}
          >
            新增活动
          </Button>,
        ]}
      />

      <Modal
        title={editingRecord ? '编辑秒杀活动' : '新增秒杀活动'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        destroyOnClose
      >
        <Form form={form} layout="vertical">
          <Form.Item
            name="activityName"
            label="活动名称"
            rules={[{ required: true, message: '请输入活动名称' }]}
          >
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          <Form.Item
            name="timeRange"
            label="活动时间"
            rules={[{ required: true, message: '请选择活动时间' }]}
          >
            <DatePicker.RangePicker showTime style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="remark" label="备注">
            <Input.TextArea rows={3} placeholder="请输入备注" />
          </Form.Item>
        </Form>
      </Modal>
    </PageContainer>
  );
};

export default SeckillList;
