import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@umijs/max';
import {
  Button,
  DatePicker,
  Form,
  Input,
  InputNumber,
  Modal,
  Radio,
  Select,
  Tag,
  message,
} from 'antd';
import dayjs from 'dayjs';
import React, { useRef, useState } from 'react';
import type { PromotionListItem, PromotionListParams, PromotionFormData, PromotionRule } from './data.d';
import { queryPromotionList, createPromotion, updatePromotion, updatePromotionStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  closed: { color: 'error', text: '已关闭' },
};

const typeMap: Record<string, string> = {
  reduction: '满减',
  discount: '满折',
};

const PromotionList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();
  const [modalVisible, setModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<PromotionListItem | null>(null);
  const [form] = Form.useForm();

  const promotionType = Form.useWatch('promotionType', form);
  const scopeValue = Form.useWatch('scope', form);

  const { mutate: handleCreateOrUpdate } = useMutation({
    mutationFn: (data: PromotionFormData & { id?: string }) => {
      if (data.id) {
        return updatePromotion(data as PromotionFormData & { id: string });
      }
      return createPromotion(data);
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
    mutationFn: updatePromotionStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleClose = (record: PromotionListItem) => {
    Modal.confirm({
      title: '确认关闭',
      content: `确认关闭活动「${record.activityName}」？`,
      okType: 'danger',
      onOk: () => handleStatusChange({ id: record.id, status: 'closed' }),
    });
  };

  const handleEdit = (record: PromotionListItem) => {
    setEditingRecord(record);
    form.setFieldsValue({
      activityName: record.activityName,
      promotionType: record.promotionType,
      scope: record.scope,
      scopeDetail: record.scopeDetail || '',
      rules: record.rules.map((r) => ({
        threshold: r.threshold,
        value: r.value,
      })),
      timeRange: [dayjs(record.startTime), dayjs(record.endTime)],
      remark: record.remark || '',
    });
    setModalVisible(true);
  };

  const handleModalOk = async () => {
    const values = await form.validateFields();
    const [startTime, endTime] = values.timeRange;
    const rules: PromotionRule[] = (values.rules || []).map(
      (r: { threshold: number; value: number }, index: number) => {
        const pType = values.promotionType;
        let description = '';
        if (pType === 'reduction') {
          description = `满${r.threshold}减${r.value}`;
        } else {
          const displayVal = r.value > 10 ? r.value / 10 : r.value;
          description = `满${r.threshold}打${displayVal.toFixed(1)}折`;
        }
        return {
          id: `rule_${Date.now()}_${index}`,
          threshold: r.threshold,
          value: r.value,
          description,
        };
      },
    );
    const data: PromotionFormData & { id?: string } = {
      activityName: values.activityName,
      promotionType: values.promotionType,
      scope: values.scope,
      scopeDetail: values.scope === 'category' ? values.scopeDetail : undefined,
      rules,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      remark: values.remark,
    };
    if (editingRecord) {
      data.id = editingRecord.id;
    }
    handleCreateOrUpdate(data);
  };

  const columns: ProColumns<PromotionListItem>[] = [
    {
      title: '活动名称',
      dataIndex: 'activityName',
      width: 180,
      render: (_, record) => (
        <a onClick={() => navigate(`/marketing/promotion/detail?id=${record.id}`)}>
          {record.activityName}
        </a>
      ),
    },
    {
      title: '类型',
      dataIndex: 'promotionType',
      width: 80,
      valueEnum: Object.fromEntries(
        Object.entries(typeMap).map(([key, val]) => [key, { text: val }]),
      ),
      render: (_, record) => typeMap[record.promotionType],
    },
    {
      title: '优惠规则',
      dataIndex: 'rules',
      width: 250,
      search: false,
      render: (_, record) => (
        <span>
          {record.rules.map((rule, idx) => (
            <Tag key={idx} color="blue" style={{ marginBottom: 4 }}>
              {rule.description}
            </Tag>
          ))}
        </span>
      ),
    },
    {
      title: '适用范围',
      dataIndex: 'scope',
      width: 120,
      search: false,
      render: (_, record) => (record.scope === 'all' ? '全场' : record.scopeDetail || '-'),
    },
    {
      title: '活动时间',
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
      title: '使用次数',
      dataIndex: 'totalUsed',
      width: 100,
      search: false,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 180,
      fixed: 'right',
      render: (_, record) => [
        <a
          key="detail"
          onClick={() => navigate(`/marketing/promotion/detail?id=${record.id}`)}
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
      <ProTable<PromotionListItem, PromotionListParams>
        headerTitle="满减/满折活动列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1300 }}
        search={{ labelWidth: 100 }}
        request={async (params) => {
          const res = await queryPromotionList(params);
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
        title={editingRecord ? '编辑满减/满折活动' : '新增满减/满折活动'}
        open={modalVisible}
        onOk={handleModalOk}
        onCancel={() => {
          setModalVisible(false);
          setEditingRecord(null);
          form.resetFields();
        }}
        width={600}
        destroyOnClose
      >
        <Form form={form} layout="vertical" initialValues={{ promotionType: 'reduction', scope: 'all' }}>
          <Form.Item
            name="activityName"
            label="活动名称"
            rules={[{ required: true, message: '请输入活动名称' }]}
          >
            <Input placeholder="请输入活动名称" />
          </Form.Item>
          <Form.Item
            name="promotionType"
            label="类型"
            rules={[{ required: true, message: '请选择类型' }]}
          >
            <Select
              placeholder="请选择类型"
              options={[
                { label: '满减', value: 'reduction' },
                { label: '满折', value: 'discount' },
              ]}
            />
          </Form.Item>
          <Form.Item name="scope" label="适用范围">
            <Radio.Group>
              <Radio value="all">全场</Radio>
              <Radio value="category">指定分类</Radio>
            </Radio.Group>
          </Form.Item>
          {scopeValue === 'category' && (
            <Form.Item name="scopeDetail" label="指定分类">
              <Input placeholder="请输入分类名称" />
            </Form.Item>
          )}
          <Form.List name="rules">
            {(fields, { add, remove }) => (
              <>
                <div style={{ marginBottom: 8, fontWeight: 500 }}>优惠规则</div>
                {fields.map((field) => (
                  <div key={field.key} style={{ display: 'flex', gap: 8, marginBottom: 8, alignItems: 'center' }}>
                    <Form.Item
                      name={[field.name, 'threshold']}
                      style={{ flex: 1, marginBottom: 0 }}
                      rules={[{ required: true, message: '请输入门槛' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        min={1}
                        placeholder="满X元"
                        addonAfter="元"
                      />
                    </Form.Item>
                    <Form.Item
                      name={[field.name, 'value']}
                      style={{ flex: 1, marginBottom: 0 }}
                      rules={[{ required: true, message: '请输入优惠值' }]}
                    >
                      <InputNumber
                        style={{ width: '100%' }}
                        min={1}
                        placeholder={promotionType === 'reduction' ? '减X元' : '打X折'}
                        addonAfter={promotionType === 'reduction' ? '元' : '折'}
                      />
                    </Form.Item>
                    <Button type="link" danger onClick={() => remove(field.name)}>
                      删除
                    </Button>
                  </div>
                ))}
                <Button type="dashed" onClick={() => add()} block style={{ marginBottom: 16 }}>
                  添加规则
                </Button>
              </>
            )}
          </Form.List>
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

export default PromotionList;
