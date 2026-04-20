import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { useNavigate } from '@umijs/max';
import { Button, Modal, message, Tag } from 'antd';
import React, { useRef } from 'react';
import type { OrderListItem, OrderListParams } from './data.d';
import { queryOrderList, updateOrderStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'default', text: '待付款' },
  paid: { color: 'processing', text: '已付款' },
  shipped: { color: 'cyan', text: '已发货' },
  completed: { color: 'success', text: '已完成' },
  cancelled: { color: 'error', text: '已取消' },
  refunding: { color: 'warning', text: '退款中' },
  refunded: { color: 'purple', text: '已退款' },
};

const OrderList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const navigate = useNavigate();
  const [messageApi, contextHolder] = message.useMessage();

  const { mutate: updateStatus } = useMutation({
    mutationFn: updateOrderStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleShip = (record: OrderListItem) => {
    Modal.confirm({
      title: '确认发货',
      content: `确认对订单 ${record.orderNo} 进行发货操作？`,
      onOk: () => updateStatus({ orderNo: record.orderNo, status: 'shipped' }),
    });
  };

  const handleCancel = (record: OrderListItem) => {
    Modal.confirm({
      title: '确认取消',
      content: `确认取消订单 ${record.orderNo}？`,
      okType: 'danger',
      onOk: () =>
        updateStatus({ orderNo: record.orderNo, status: 'cancelled' }),
    });
  };

  const columns: ProColumns<OrderListItem>[] = [
    {
      title: '订单号',
      dataIndex: 'orderNo',
      width: 200,
      render: (_, record) => (
        <a onClick={() => navigate(`/order/detail?orderNo=${record.orderNo}`)}>
          {record.orderNo}
        </a>
      ),
    },
    {
      title: '会员',
      dataIndex: 'memberName',
      width: 100,
    },
    {
      title: '订单金额',
      dataIndex: 'totalAmount',
      width: 120,
      search: false,
      render: (_, record) => `¥${record.totalAmount.toFixed(2)}`,
      sorter: true,
    },
    {
      title: '实付金额',
      dataIndex: 'payAmount',
      width: 120,
      search: false,
      render: (_, record) => `¥${record.payAmount.toFixed(2)}`,
    },
    {
      title: '订单状态',
      dataIndex: 'status',
      width: 100,
      valueEnum: Object.fromEntries(
        Object.entries(statusMap).map(([key, val]) => [
          key,
          { text: val.text },
        ]),
      ),
      render: (_, record) => {
        const s = statusMap[record.status];
        return <Tag color={s?.color}>{s?.text}</Tag>;
      },
    },
    {
      title: '下单时间',
      dataIndex: 'createTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
      sorter: true,
    },
    {
      title: '下单时间范围',
      dataIndex: 'createTime',
      valueType: 'dateTimeRange',
      hideInTable: true,
      search: {
        transform: (value) => ({
          startTime: value[0],
          endTime: value[1],
        }),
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
          onClick={() => navigate(`/order/detail?orderNo=${record.orderNo}`)}
        >
          详情
        </a>,
        record.status === 'paid' && (
          <a key="ship" onClick={() => handleShip(record)}>
            发货
          </a>
        ),
        ['pending', 'paid'].includes(record.status) && (
          <a
            key="cancel"
            style={{ color: 'red' }}
            onClick={() => handleCancel(record)}
          >
            取消
          </a>
        ),
      ],
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<OrderListItem, OrderListParams>
        headerTitle="订单列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1200 }}
        search={{
          labelWidth: 100,
        }}
        request={async (params) => {
          const res = await queryOrderList(params);
          return {
            data: res.data,
            total: res.total,
            success: res.success,
          };
        }}
        columns={columns}
        toolBarRender={() => [
          <Button key="export" type="primary">
            导出订单
          </Button>,
        ]}
      />
    </PageContainer>
  );
};

export default OrderList;
