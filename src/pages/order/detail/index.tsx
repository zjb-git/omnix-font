import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from '@umijs/max';
import { Card, Descriptions, Image, Steps, Table, Tag, Typography } from 'antd';
import React from 'react';
import type { OrderListItem } from '../list/data.d';
import { queryOrderDetail } from './service';

const { Title } = Typography;

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'default', text: '待付款' },
  paid: { color: 'processing', text: '已付款' },
  shipped: { color: 'cyan', text: '已发货' },
  completed: { color: 'success', text: '已完成' },
  cancelled: { color: 'error', text: '已取消' },
  refunding: { color: 'warning', text: '退款中' },
  refunded: { color: 'purple', text: '已退款' },
};

const statusStepMap: Record<string, number> = {
  pending: 0,
  paid: 1,
  shipped: 2,
  completed: 3,
  cancelled: -1,
  refunding: 2,
  refunded: 2,
};

const OrderDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const orderNo = searchParams.get('orderNo') || '';

  const { data: orderData, isLoading } = useQuery({
    queryKey: ['order-detail', orderNo],
    queryFn: () => queryOrderDetail(orderNo).then((res) => res.data),
    enabled: !!orderNo,
  });

  const order = orderData as OrderListItem | undefined;
  const currentStep = order ? (statusStepMap[order.status] ?? 0) : 0;

  const itemColumns = [
    {
      title: '商品',
      dataIndex: 'productName',
      render: (_: string, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Image
            src={record.productImage}
            width={50}
            height={50}
            style={{ borderRadius: 4 }}
          />
          <div>
            <div>{record.productName}</div>
            <div style={{ color: '#999', fontSize: 12 }}>{record.skuName}</div>
          </div>
        </div>
      ),
    },
    {
      title: '单价',
      dataIndex: 'price',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    { title: '数量', dataIndex: 'quantity' },
    {
      title: '小计',
      dataIndex: 'totalPrice',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
  ];

  return (
    <PageContainer title={`订单详情 - ${orderNo}`} loading={isLoading}>
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>订单进度</Title>
        {order?.status === 'cancelled' ? (
          <Steps
            current={0}
            status="error"
            items={[
              { title: '提交订单', description: order?.createTime || '-' },
              { title: '已取消', description: order?.createTime || '-' },
            ]}
          />
        ) : (
          <Steps
            current={currentStep}
            items={[
              { title: '提交订单', description: order?.createTime || '-' },
              { title: '付款成功', description: order?.payTime || '-' },
              { title: '已发货', description: order?.shipTime || '-' },
              { title: '已完成', description: order?.completeTime || '-' },
            ]}
          />
        )}
      </Card>

      <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
        <Card style={{ flex: 1 }}>
          <Title level={5}>订单信息</Title>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="订单号">
              {order?.orderNo}
            </Descriptions.Item>
            <Descriptions.Item label="订单状态">
              {order && (
                <Tag color={statusMap[order.status]?.color}>
                  {statusMap[order.status]?.text}
                </Tag>
              )}
            </Descriptions.Item>
            <Descriptions.Item label="会员">
              {order?.memberName}
            </Descriptions.Item>
            <Descriptions.Item label="手机号">
              {order?.memberPhone}
            </Descriptions.Item>
            <Descriptions.Item label="下单时间">
              {order?.createTime}
            </Descriptions.Item>
            <Descriptions.Item label="付款时间">
              {order?.payTime || '-'}
            </Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>
              {order?.remark || '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
        <Card style={{ flex: 1 }}>
          <Title level={5}>收货信息</Title>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="收货人">
              {order?.address?.name}
            </Descriptions.Item>
            <Descriptions.Item label="联系电话">
              {order?.address?.phone}
            </Descriptions.Item>
            <Descriptions.Item label="收货地址">
              {order?.address
                ? `${order.address.province}${order.address.city}${order.address.district} ${order.address.detail}`
                : '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </div>

      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>商品信息</Title>
        <Table
          columns={itemColumns}
          dataSource={order?.items || []}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      <Card>
        <Title level={5}>费用信息</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="商品总额">
            ¥{order?.totalAmount?.toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="运费">
            ¥{order?.freightAmount?.toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="优惠金额">
            ¥{order?.discountAmount?.toFixed(2)}
          </Descriptions.Item>
          <Descriptions.Item label="实付金额">
            <span style={{ color: '#f50', fontSize: 18, fontWeight: 'bold' }}>
              ¥{order?.payAmount?.toFixed(2)}
            </span>
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageContainer>
  );
};

export default OrderDetail;
