# 订单中心 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 Ant Design Pro 模板基础上搭建完整的订单中心模块，包含订单列表、订单详情、退款管理三大页面，使用 Mock 数据驱动开发。

**Architecture:** 遵循项目现有的 UmiJS 路由 + ProTable/ProDescriptions + React Query + Mock 模式。每个页面由 index.tsx（主组件）、service.ts（API）、data.d.ts（类型）组成，Mock 数据放在 mock/ 目录。

**Tech Stack:** UmiJS 4.x, Ant Design ProComponents (ProTable, ProDescriptions, PageContainer), React Query, TypeScript, Mock.js (Express 风格)

---

## File Structure

```
config/routes.ts                              # 新增订单中心路由
src/locales/zh-CN/menu.ts                     # 新增菜单翻译
src/pages/order/
├── list/
│   ├── index.tsx                             # 订单列表页（ProTable）
│   ├── service.ts                            # 订单列表 API
│   └── data.d.ts                             # 订单类型定义
├── detail/
│   ├── index.tsx                             # 订单详情页（ProDescriptions + Timeline）
│   ├── service.ts                            # 订单详情 API
│   └── data.d.ts                             # 详情类型（复用订单类型）
└── refund/
    ├── index.tsx                             # 退款列表页（ProTable）
    ├── service.ts                            # 退款 API
    └── data.d.ts                             # 退款类型定义
mock/order.ts                                 # 订单相关 Mock 数据
```

---

### Task 1: 订单类型定义

**Files:**
- Create: `src/pages/order/list/data.d.ts`

- [ ] **Step 1: 创建订单类型文件**

```typescript
// src/pages/order/list/data.d.ts

/** 订单状态 */
export type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'refunding' | 'refunded';

/** 订单项 */
export type OrderItem = {
  id: string;
  productName: string;
  productImage: string;
  skuName: string;
  price: number;
  quantity: number;
  totalPrice: number;
};

/** 收货地址 */
export type ShippingAddress = {
  name: string;
  phone: string;
  province: string;
  city: string;
  district: string;
  detail: string;
};

/** 订单列表项 */
export type OrderListItem = {
  id: string;
  orderNo: string;
  memberName: string;
  memberPhone: string;
  totalAmount: number;
  payAmount: number;
  freightAmount: number;
  discountAmount: number;
  status: OrderStatus;
  payTime?: string;
  shipTime?: string;
  completeTime?: string;
  createTime: string;
  remark?: string;
  items: OrderItem[];
  address?: ShippingAddress;
};

/** 订单列表查询参数 */
export type OrderListParams = {
  current?: number;
  pageSize?: number;
  orderNo?: string;
  memberName?: string;
  status?: OrderStatus | 'all';
  createTime?: [string, string];
};
```

- [ ] **Step 2: 创建退款类型文件**

```typescript
// src/pages/order/refund/data.d.ts

/** 退款状态 */
export type RefundStatus = 'pending' | 'approved' | 'rejected' | 'completed';

/** 退款类型 */
export type RefundType = 'refund_only' | 'refund_return';

/** 退款列表项 */
export type RefundListItem = {
  id: string;
  refundNo: string;
  orderNo: string;
  memberName: string;
  productName: string;
  productImage: string;
  refundType: RefundType;
  refundAmount: number;
  reason: string;
  status: RefundStatus;
  applyTime: string;
  processTime?: string;
  completeTime?: string;
  remark?: string;
};

/** 退款列表查询参数 */
export type RefundListParams = {
  current?: number;
  pageSize?: number;
  refundNo?: string;
  orderNo?: string;
  status?: RefundStatus | 'all';
  applyTime?: [string, string];
};
```

---

### Task 2: Mock 数据

**Files:**
- Create: `mock/order.ts`

- [ ] **Step 1: 创建订单 Mock 数据**

```typescript
// mock/order.ts
import type { Request, Response } from 'express';
import dayjs from 'dayjs';

// ============ 订单 Mock ============
const orderStatuses: OrderStatus[] = ['pending', 'paid', 'shipped', 'completed', 'cancelled', 'refunding', 'refunded'];

const productNames = [
  'iPhone 16 Pro Max 256GB', 'MacBook Air M4', 'AirPods Pro 3',
  'iPad Pro 13寸 M4', 'Apple Watch Ultra 3', '小米15 Ultra',
  '华为 Mate 70 Pro+', '三星 Galaxy S25 Ultra', 'Sony WH-1000XM6',
  'Nintendo Switch 2',
];

const skuNames = ['白色 128G', '黑色 256G', '金色 512G', '蓝色 1TB', '标准版', 'Pro 版'];

const memberNames = ['张三', '李四', '王五', '赵六', '钱七', '孙八', '周九', '吴十', '郑十一', '冯十二'];

function genOrders(count: number) {
  const orders: any[] = [];
  for (let i = 0; i < count; i++) {
    const itemCount = Math.floor(Math.random() * 3) + 1;
    const items = [];
    for (let j = 0; j < itemCount; j++) {
      const price = Math.floor(Math.random() * 8000) + 100;
      const quantity = Math.floor(Math.random() * 3) + 1;
      items.push({
        id: `item_${i}_${j}`,
        productName: productNames[Math.floor(Math.random() * productNames.length)],
        productImage: `https://picsum.photos/seed/${i}${j}/100/100`,
        skuName: skuNames[Math.floor(Math.random() * skuNames.length)],
        price,
        quantity,
        totalPrice: price * quantity,
      });
    }
    const totalAmount = items.reduce((sum, item) => sum + item.totalPrice, 0);
    const freightAmount = Math.random() > 0.5 ? 0 : 10;
    const discountAmount = Math.floor(Math.random() * 200);
    const status = orderStatuses[Math.floor(Math.random() * orderStatuses.length)];
    const createDate = dayjs().subtract(Math.floor(Math.random() * 30), 'day');

    orders.push({
      id: `order_${10000 + i}`,
      orderNo: `ORD${dayjs(createDate).format('YYYYMMDD')}${String(1000 + i).padStart(4, '0')}`,
      memberName: memberNames[Math.floor(Math.random() * memberNames.length)],
      memberPhone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
      totalAmount,
      payAmount: totalAmount - discountAmount + freightAmount,
      freightAmount,
      discountAmount,
      status,
      payTime: status !== 'pending' ? dayjs(createDate).add(5, 'minute').format('YYYY-MM-DD HH:mm:ss') : undefined,
      shipTime: ['shipped', 'completed'].includes(status) ? dayjs(createDate).add(1, 'day').format('YYYY-MM-DD HH:mm:ss') : undefined,
      completeTime: status === 'completed' ? dayjs(createDate).add(7, 'day').format('YYYY-MM-DD HH:mm:ss') : undefined,
      createTime: createDate.format('YYYY-MM-DD HH:mm:ss'),
      remark: Math.random() > 0.7 ? '请尽快发货' : '',
      items,
      address: {
        name: memberNames[Math.floor(Math.random() * memberNames.length)],
        phone: `138${String(Math.floor(Math.random() * 100000000)).padStart(8, '0')}`,
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        detail: '文三路xxx号',
      },
    });
  }
  return orders;
}

const orderDataSource = genOrders(86);

// ============ 退款 Mock ============
const refundStatuses: RefundStatus[] = ['pending', 'approved', 'rejected', 'completed'];
const refundTypes: RefundType[] = ['refund_only', 'refund_return'];
const reasons = ['商品质量问题', '商品与描述不符', '收到商品损坏', '不想要了', '拍错/多拍', '其他原因'];

function genRefunds(count: number) {
  const refunds: any[] = [];
  for (let i = 0; i < count; i++) {
    const applyDate = dayjs().subtract(Math.floor(Math.random() * 15), 'day');
    const status = refundStatuses[Math.floor(Math.random() * refundStatuses.length)];
    refunds.push({
      id: `refund_${20000 + i}`,
      refundNo: `REF${dayjs(applyDate).format('YYYYMMDD')}${String(2000 + i).padStart(4, '0')}`,
      orderNo: orderDataSource[i % orderDataSource.length].orderNo,
      memberName: memberNames[Math.floor(Math.random() * memberNames.length)],
      productName: productNames[Math.floor(Math.random() * productNames.length)],
      productImage: `https://picsum.photos/seed/refund${i}/100/100`,
      refundType: refundTypes[Math.floor(Math.random() * refundTypes.length)],
      refundAmount: Math.floor(Math.random() * 5000) + 50,
      reason: reasons[Math.floor(Math.random() * reasons.length)],
      status,
      applyTime: applyDate.format('YYYY-MM-DD HH:mm:ss'),
      processTime: status !== 'pending' ? dayjs(applyDate).add(2, 'hour').format('YYYY-MM-DD HH:mm:ss') : undefined,
      completeTime: status === 'completed' ? dayjs(applyDate).add(3, 'day').format('YYYY-MM-DD HH:mm:ss') : undefined,
      remark: Math.random() > 0.5 ? '同意退款' : '',
    });
  }
  return refunds;
}

const refundDataSource = genRefunds(42);

// ============ Handlers ============

function getOrderList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, orderNo, memberName, status } = req.query;
  let dataSource = [...orderDataSource];

  if (orderNo) {
    dataSource = dataSource.filter((item) => item.orderNo.includes(orderNo as string));
  }
  if (memberName) {
    dataSource = dataSource.filter((item) => item.memberName.includes(memberName as string));
  }
  if (status && status !== 'all') {
    dataSource = dataSource.filter((item) => item.status === status);
  }

  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);

  res.json({
    data: dataSource.slice(start, end),
    total: dataSource.length,
    success: true,
    pageSize: Number(pageSize),
    current: Number(current),
  });
}

function getOrderDetail(req: Request, res: Response) {
  const { orderNo } = req.query;
  const order = orderDataSource.find((item) => item.orderNo === orderNo);
  if (order) {
    res.json({ data: order, success: true });
  } else {
    res.json({ data: null, success: false, errorMessage: '订单不存在' });
  }
}

function updateOrderStatus(req: Request, res: Response) {
  const { orderNo, status } = req.body;
  const index = orderDataSource.findIndex((item) => item.orderNo === orderNo);
  if (index > -1) {
    orderDataSource[index].status = status;
    res.json({ success: true, data: orderDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '订单不存在' });
  }
}

function getRefundList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, refundNo, orderNo, status } = req.query;
  let dataSource = [...refundDataSource];

  if (refundNo) {
    dataSource = dataSource.filter((item) => item.refundNo.includes(refundNo as string));
  }
  if (orderNo) {
    dataSource = dataSource.filter((item) => item.orderNo.includes(orderNo as string));
  }
  if (status && status !== 'all') {
    dataSource = dataSource.filter((item) => item.status === status);
  }

  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);

  res.json({
    data: dataSource.slice(start, end),
    total: dataSource.length,
    success: true,
    pageSize: Number(pageSize),
    current: Number(current),
  });
}

function updateRefundStatus(req: Request, res: Response) {
  const { refundNo, status, remark } = req.body;
  const index = refundDataSource.findIndex((item) => item.refundNo === refundNo);
  if (index > -1) {
    refundDataSource[index].status = status;
    refundDataSource[index].remark = remark || '';
    refundDataSource[index].processTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
    if (status === 'completed') {
      refundDataSource[index].completeTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
    }
    res.json({ success: true, data: refundDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '退款单不存在' });
  }
}

export default {
  'GET /api/order/list': getOrderList,
  'GET /api/order/detail': getOrderDetail,
  'POST /api/order/updateStatus': updateOrderStatus,
  'GET /api/order/refund/list': getRefundList,
  'POST /api/order/refund/updateStatus': updateRefundStatus,
};
```

---

### Task 3: 订单服务层

**Files:**
- Create: `src/pages/order/list/service.ts`
- Create: `src/pages/order/detail/service.ts`
- Create: `src/pages/order/refund/service.ts`

- [ ] **Step 1: 创建订单列表服务**

```typescript
// src/pages/order/list/service.ts
import { request } from '@umijs/max';
import type { OrderListItem, OrderListParams } from './data.d';

/** 查询订单列表 */
export async function queryOrderList(
  params: OrderListParams,
): Promise<{ data: OrderListItem[]; total: number; success: boolean }> {
  return request('/api/order/list', { params });
}

/** 更新订单状态（发货、取消等） */
export async function updateOrderStatus(params: {
  orderNo: string;
  status: string;
}): Promise<{ success: boolean; data?: OrderListItem }> {
  return request('/api/order/updateStatus', {
    method: 'POST',
    data: params,
  });
}
```

- [ ] **Step 2: 创建订单详情服务**

```typescript
// src/pages/order/detail/service.ts
import { request } from '@umijs/max';
import type { OrderListItem } from '../list/data.d';

/** 查询订单详情 */
export async function queryOrderDetail(
  orderNo: string,
): Promise<{ data: OrderListItem; success: boolean }> {
  return request('/api/order/detail', { params: { orderNo } });
}
```

- [ ] **Step 3: 创建退款服务**

```typescript
// src/pages/order/refund/service.ts
import { request } from '@umijs/max';
import type { RefundListItem, RefundListParams } from './data.d';

/** 查询退款列表 */
export async function queryRefundList(
  params: RefundListParams,
): Promise<{ data: RefundListItem[]; total: number; success: boolean }> {
  return request('/api/order/refund/list', { params });
}

/** 审核退款（同意/拒绝/完成） */
export async function updateRefundStatus(params: {
  refundNo: string;
  status: string;
  remark?: string;
}): Promise<{ success: boolean; data?: RefundListItem }> {
  return request('/api/order/refund/updateStatus', {
    method: 'POST',
    data: params,
  });
}
```

---

### Task 4: 订单列表页

**Files:**
- Create: `src/pages/order/list/index.tsx`

- [ ] **Step 1: 创建订单列表页面**

```typescript
// src/pages/order/list/index.tsx
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { Button, Modal, Tag, message } from 'antd';
import React, { useRef } from 'react';
import { useNavigate } from '@umijs/max';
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
      onOk: () => updateStatus({ orderNo: record.orderNo, status: 'cancelled' }),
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
        Object.entries(statusMap).map(([key, val]) => [key, { text: val.text }]),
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
          <a key="cancel" style={{ color: 'red' }} onClick={() => handleCancel(record)}>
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
```

---

### Task 5: 订单详情页

**Files:**
- Create: `src/pages/order/detail/index.tsx`

- [ ] **Step 1: 创建订单详情页面**

```typescript
// src/pages/order/detail/index.tsx
import {
  PageContainer,
  ProDescriptions,
} from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import {
  Card,
  Descriptions,
  Image,
  Steps,
  Table,
  Tag,
  Typography,
} from 'antd';
import React from 'react';
import { useSearchParams } from '@umijs/max';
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
  const currentStep = order ? statusStepMap[order.status] ?? 0 : 0;

  const itemColumns = [
    {
      title: '商品',
      dataIndex: 'productName',
      render: (_: string, record: any) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Image src={record.productImage} width={50} height={50} style={{ borderRadius: 4 }} />
          <div>
            <div>{record.productName}</div>
            <div style={{ color: '#999', fontSize: 12 }}>{record.skuName}</div>
          </div>
        </div>
      ),
    },
    { title: '单价', dataIndex: 'price', render: (v: number) => `¥${v.toFixed(2)}` },
    { title: '数量', dataIndex: 'quantity' },
    { title: '小计', dataIndex: 'totalPrice', render: (v: number) => `¥${v.toFixed(2)}` },
  ];

  return (
    <PageContainer
      title={`订单详情 - ${orderNo}`}
      loading={isLoading}
    >
      {/* 订单进度 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>订单进度</Title>
        {order?.status === 'cancelled' ? (
          <Steps current={0} status="error">
            <Steps.Step title="已取消" description={order.createTime} />
          </Steps>
        ) : (
          <Steps current={currentStep}>
            <Steps.Step title="提交订单" description={order?.createTime} />
            <Steps.Step title="付款成功" description={order?.payTime} />
            <Steps.Step title="已发货" description={order?.shipTime} />
            <Steps.Step title="已完成" description={order?.completeTime} />
          </Steps>
        )}
      </Card>

      {/* 基本信息 + 收货地址 */}
      <div style={{ display: 'flex', gap: 24, marginBottom: 24 }}>
        <Card style={{ flex: 1 }}>
          <Title level={5}>订单信息</Title>
          <Descriptions column={2} bordered size="small">
            <Descriptions.Item label="订单号">{order?.orderNo}</Descriptions.Item>
            <Descriptions.Item label="订单状态">
              {order && <Tag color={statusMap[order.status]?.color}>{statusMap[order.status]?.text}</Tag>}
            </Descriptions.Item>
            <Descriptions.Item label="会员">{order?.memberName}</Descriptions.Item>
            <Descriptions.Item label="手机号">{order?.memberPhone}</Descriptions.Item>
            <Descriptions.Item label="下单时间">{order?.createTime}</Descriptions.Item>
            <Descriptions.Item label="付款时间">{order?.payTime || '-'}</Descriptions.Item>
            <Descriptions.Item label="备注" span={2}>{order?.remark || '-'}</Descriptions.Item>
          </Descriptions>
        </Card>
        <Card style={{ flex: 1 }}>
          <Title level={5}>收货信息</Title>
          <Descriptions column={1} bordered size="small">
            <Descriptions.Item label="收货人">{order?.address?.name}</Descriptions.Item>
            <Descriptions.Item label="联系电话">{order?.address?.phone}</Descriptions.Item>
            <Descriptions.Item label="收货地址">
              {order?.address ? `${order.address.province}${order.address.city}${order.address.district} ${order.address.detail}` : '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>
      </div>

      {/* 商品列表 */}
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

      {/* 费用信息 */}
      <Card>
        <Title level={5}>费用信息</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="商品总额">¥{order?.totalAmount?.toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="运费">¥{order?.freightAmount?.toFixed(2)}</Descriptions.Item>
          <Descriptions.Item label="优惠金额">¥{order?.discountAmount?.toFixed(2)}</Descriptions.Item>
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
```

---

### Task 6: 退款列表页

**Files:**
- Create: `src/pages/order/refund/index.tsx`

- [ ] **Step 1: 创建退款列表页面**

```typescript
// src/pages/order/refund/index.tsx
import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { Image, Modal, Tag, Input, message } from 'antd';
import React, { useRef, useState } from 'react';
import type { RefundListItem, RefundListParams } from './data.d';
import { queryRefundList, updateRefundStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'warning', text: '待审核' },
  approved: { color: 'processing', text: '已同意' },
  rejected: { color: 'error', text: '已拒绝' },
  completed: { color: 'success', text: '已完成' },
};

const typeMap: Record<string, string> = {
  refund_only: '仅退款',
  refund_return: '退货退款',
};

const RefundList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rejectModal, setRejectModal] = useState<{ visible: boolean; record?: RefundListItem; remark: string }>({
    visible: false,
    remark: '',
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: updateRefundStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleApprove = (record: RefundListItem) => {
    Modal.confirm({
      title: '同意退款',
      content: `确认同意退款单 ${record.refundNo}，退款金额 ¥${record.refundAmount.toFixed(2)}？`,
      onOk: () => updateStatus({ refundNo: record.refundNo, status: 'approved' }),
    });
  };

  const handleComplete = (record: RefundListItem) => {
    Modal.confirm({
      title: '完成退款',
      content: `确认已完成退款单 ${record.refundNo} 的退款操作？`,
      onOk: () => updateStatus({ refundNo: record.refundNo, status: 'completed' }),
    });
  };

  const handleReject = (record: RefundListItem) => {
    setRejectModal({ visible: true, record, remark: '' });
  };

  const columns: ProColumns<RefundListItem>[] = [
    {
      title: '退款单号',
      dataIndex: 'refundNo',
      width: 200,
    },
    {
      title: '订单号',
      dataIndex: 'orderNo',
      width: 200,
    },
    {
      title: '商品',
      dataIndex: 'productName',
      width: 250,
      search: false,
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Image src={record.productImage} width={40} height={40} style={{ borderRadius: 4 }} />
          <span>{record.productName}</span>
        </div>
      ),
    },
    {
      title: '退款类型',
      dataIndex: 'refundType',
      width: 100,
      search: false,
      render: (_, record) => typeMap[record.refundType],
    },
    {
      title: '退款金额',
      dataIndex: 'refundAmount',
      width: 120,
      search: false,
      render: (_, record) => (
        <span style={{ color: '#f50' }}>¥{record.refundAmount.toFixed(2)}</span>
      ),
    },
    {
      title: '退款原因',
      dataIndex: 'reason',
      width: 120,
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
      title: '申请时间',
      dataIndex: 'applyTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 160,
      fixed: 'right',
      render: (_, record) => [
        record.status === 'pending' && (
          <a key="approve" onClick={() => handleApprove(record)}>同意</a>
        ),
        record.status === 'pending' && (
          <a key="reject" style={{ color: 'red' }} onClick={() => handleReject(record)}>拒绝</a>
        ),
        record.status === 'approved' && (
          <a key="complete" onClick={() => handleComplete(record)}>确认退款</a>
        ),
      ].filter(Boolean),
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<RefundListItem, RefundListParams>
        headerTitle="退款列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1400 }}
        search={{ labelWidth: 100 }}
        request={async (params) => {
          const res = await queryRefundList(params);
          return { data: res.data, total: res.total, success: res.success };
        }}
        columns={columns}
      />

      {/* 拒绝弹窗 */}
      <Modal
        title="拒绝退款"
        open={rejectModal.visible}
        onOk={() => {
          updateStatus({
            refundNo: rejectModal.record?.refundNo || '',
            status: 'rejected',
            remark: rejectModal.remark,
          });
          setRejectModal({ visible: false, remark: '' });
        }}
        onCancel={() => setRejectModal({ visible: false, remark: '' })}
      >
        <div style={{ marginBottom: 16 }}>
          确认拒绝退款单 {rejectModal.record?.refundNo}？
        </div>
        <Input.TextArea
          rows={3}
          placeholder="请输入拒绝原因"
          value={rejectModal.remark}
          onChange={(e) => setRejectModal({ ...rejectModal, remark: e.target.value })}
        />
      </Modal>
    </PageContainer>
  );
};

export default RefundList;
```

---

### Task 7: 路由与菜单配置

**Files:**
- Modify: `config/routes.ts` — 替换现有 demo 路由为订单中心路由
- Modify: `src/locales/zh-CN/menu.ts` — 新增菜单翻译

- [ ] **Step 1: 在 routes.ts 中新增订单中心路由**

在 `config/routes.ts` 文件中，在 `/welcome` 路由之后添加订单中心路由块：

```typescript
  {
    path: '/order',
    name: 'order',
    icon: 'shoppingCart',
    routes: [
      {
        path: '/order',
        redirect: '/order/list',
      },
      {
        name: 'order-list',
        icon: 'unorderedList',
        path: '/order/list',
        component: './order/list',
      },
      {
        name: 'order-detail',
        icon: 'profile',
        path: '/order/detail',
        component: './order/detail',
        hideInMenu: true,
      },
      {
        name: 'order-refund',
        icon: 'rollback',
        path: '/order/refund',
        component: './order/refund',
      },
    ],
  },
```

- [ ] **Step 2: 在 menu.ts 中新增翻译**

在 `src/locales/zh-CN/menu.ts` 文件末尾的 `}` 之前添加：

```typescript
  'menu.order': '订单中心',
  'menu.order.order-list': '订单列表',
  'menu.order.order-detail': '订单详情',
  'menu.order.order-refund': '退款管理',
```

---

### Task 8: 验证与提交

- [ ] **Step 1: 启动开发服务器验证**

Run: `pnpm start`

验证清单：
1. 访问 http://localhost:8000 登录后，左侧菜单出现「订单中心」
2. 点击「订单列表」，表格能正常加载 Mock 数据
3. 搜索订单号、会员名、状态筛选正常
4. 点击订单号或「详情」跳转到订单详情页
5. 详情页显示订单进度、信息、商品、费用
6. 「发货」和「取消」操作弹窗正常
7. 点击「退款管理」，表格能正常加载 Mock 数据
8. 退款的「同意」「拒绝」「确认退款」操作正常

- [ ] **Step 2: 提交代码**

```bash
git add config/routes.ts src/locales/zh-CN/menu.ts src/pages/order/ mock/order.ts
git commit -m "feat: add order center module (list, detail, refund)"
```
