import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@umijs/max';
import { Button, DatePicker, Form, Input, InputNumber, Modal, Select, Tag, message } from 'antd';
import dayjs from 'dayjs';
import React, { useRef, useState } from 'react';
import type { CouponListItem, CouponListParams, CouponFormData } from './data.d';
import { queryCouponList, createCoupon, updateCoupon, updateCouponStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  expired: { color: 'default', text: '已过期' },
  closed: { color: 'error', text: '已关闭' },
};

const typeMap: Record<string, string> = {
  fixed: '满减券',
  percent: '折扣券',
  free_shipping: '包邮券',
};

const CouponList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<CouponListItem | null>(null);
  const [form] = Form.useForm();

  const couponType = Form.useWatch('couponType', form);

  const { mutate: handleCreateOrUpdate } = useMutation({
    mutationFn: (data: CouponFormData & { id?: string }) => {
      if (data.id) {
        return updateCoupon(data as CouponFormData & { id: string });
      }
      return createCoupon(data);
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
    mutationFn: updateCouponStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleClose = (record: CouponListItem) => {
    Modal.confirm({
      title: '确认关闭',
      content: `确认关闭优惠券「${record.couponName}」？`,
      okType: 'danger',
      onOk: () => handleStatusChange({ id: record.id, status: 'closed' }),
    });
  };

  const handleEdit = (record: CouponListItem) => {
    setEditingRecord(record);
    form.setFieldsValue({
      couponName: record.couponName,
      couponType: record.couponType,
      value: record.value,
      minAmount: record.minAmount,
      totalCount: record.totalCount,
      perLimit: record.perLimit,
      timeRange: [dayjs(record.startTime), dayjs(record.endTime)],
      remark: record.remark || '',
    });
    setModalVisible(true);
  };

  const handleModalOk = async () => {
    const values = await form.validateFields();
    const [startTime, endTime] = values.timeRange;
    const data: CouponFormData & { id?: string } = {
      couponName: values.couponName,
      couponType: values.couponType,
      value: values.value || 0,
      minAmount: values.minAmount || 0,
      totalCount: values.totalCount,
      perLimit: values.perLimit,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      remark: values.remark,
    };
    if (editingRecord) {
      data.id = editingRecord.id;
    }
    handleCreateOrUpdate(data);
  };

  const renderValue = (record: CouponListItem) => {
    if (record.couponType === 'fixed') return `¥${record.value}`;
    if (record.couponType === 'percent') {
      const discount = record.value > 10 ? record.value / 10 : record.value;
      return `${discount.toFixed(1)}折`;
    }
    return '包邮';
  };

  const columns: ProColumns<CouponListItem>[] = [
    {
      title: '券名称',
      dataIndex: 'couponName',
      width: 160,
      render: (_, record) => (
        <a onClick={() => navigate(`/marketing/coupon/detail?id=${record.id}`)}>
          {record.couponName}
        </a>
      ),
    },
    {
      title: '类型',
      dataIndex: 'couponType',
      width: 100,
      valueEnum: Object.fromEntries(
        Object.entries(typeMap).map(([key, val]) => [key, { text: val }]),
      ),
      render: (_, record) => typeMap[record.couponType],
    },
    {
      title: '面额/折扣',
      dataIndex: 'value',
      width: 120,
      search: false,
      render: (_, record) => renderValue(record),
    },
    {
      title: '最低消费',
      dataIndex: 'minAmount',
      width: 100,
      search: false,
      render: (_, record) => (record.minAmount > 0 ? `满¥${record.minAmount}` : '无门槛'),
    },
    {
      title: '发放/领取/使用',
      dataIndex: 'totalCount',
      width: 150,
      search: false,
      render: (_, record) => `${record.totalCount} / ${record.claimedCount} / ${record.usedCount}`,
    },
    {
      title: '有效期',
      dataIndex: 'startTime',
      width: 200,
      search: false,
      render: (_, record) => `${record.startTime} ~ ${record.endTime}`,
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
      title: '操作',
      valueType: 'option',
      width: 180,
      fixed: 'right',
      render: (_, record) => [
        <a
          key="detail"
          onClick={() => navigate(`/marketing/coupon/detail?id=${record.id}`)}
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
      <ProTable<CouponListItem, CouponListParams>
        headerTitle="优惠券列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1200 }}
        search={{ labelWidth: 100 }}
        request={async (params) => {
          const res = await queryCouponList(params);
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
            新增优惠券
          </Button>,
        ]}
      />

      <Modal
        title={editingRecord ? '编辑优惠券' : '新增优惠券'}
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
            name="couponName"
            label="券名称"
            rules={[{ required: true, message: '请输入券名称' }]}
          >
            <Input placeholder="请输入券名称" />
          </Form.Item>
          <Form.Item
            name="couponType"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select
              placeholder="请选择类型"
              options={[
                { label: '满减券', value: 'fixed' },
                { label: '折扣券', value: 'percent' },
                { label: '包邮券', value: 'free_shipping' },
              ]}
            />
          </Form.Item>
          {couponType !== 'free_shipping' && (
            <Form.Item
              name="value"
              label={couponType === 'fixed' ? '面额(元)' : '折扣(%)'}
              rules={[{ required: true, message: '请输入' }]}
            >
              <InputNumber
                style={{ width: '100%' }}
                min={couponType === 'fixed' ? 1 : 1}
                max={couponType === 'fixed' ? 10000 : 99}
                placeholder={couponType === 'fixed' ? '请输入面额' : '请输入折扣值(如85表示8.5折)'}
              />
            </Form.Item>
          )}
          <Form.Item name="minAmount" label="最低消费金额">
            <InputNumber style={{ width: '100%' }} min={0} addonAfter="元" placeholder="0表示无门槛" />
          </Form.Item>
          <Form.Item
            name="totalCount"
            label="发放总量"
            rules={[{ required: true, message: '请输入发放总量' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入发放总量" />
          </Form.Item>
          <Form.Item
            name="perLimit"
            label="每人限领"
            rules={[{ required: true, message: '请输入每人限领数量' }]}
          >
            <InputNumber style={{ width: '100%' }} min={1} placeholder="请输入每人限领数量" />
          </Form.Item>
          <Form.Item
            name="timeRange"
            label="有效期"
            rules={[{ required: true, message: '请选择有效期' }]}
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

export default CouponList;
