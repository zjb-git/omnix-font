import type { Request, Response } from 'express';
import dayjs from 'dayjs';

type OrderStatus = 'pending' | 'paid' | 'shipped' | 'completed' | 'cancelled' | 'refunding' | 'refunded';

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

type RefundStatus = 'pending' | 'approved' | 'rejected' | 'completed';
const refundStatuses: RefundStatus[] = ['pending', 'approved', 'rejected', 'completed'];
const refundTypes: ('refund_only' | 'refund_return')[] = ['refund_only', 'refund_return'];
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

function getOrderList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, orderNo, memberName, status } = req.query;
  let dataSource = [...orderDataSource];
  if (orderNo) dataSource = dataSource.filter((item) => item.orderNo.includes(orderNo as string));
  if (memberName) dataSource = dataSource.filter((item) => item.memberName.includes(memberName as string));
  if (status && status !== 'all') dataSource = dataSource.filter((item) => item.status === status);
  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);
  res.json({ data: dataSource.slice(start, end), total: dataSource.length, success: true, pageSize: Number(pageSize), current: Number(current) });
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
  if (refundNo) dataSource = dataSource.filter((item) => item.refundNo.includes(refundNo as string));
  if (orderNo) dataSource = dataSource.filter((item) => item.orderNo.includes(orderNo as string));
  if (status && status !== 'all') dataSource = dataSource.filter((item) => item.status === status);
  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);
  res.json({ data: dataSource.slice(start, end), total: dataSource.length, success: true, pageSize: Number(pageSize), current: Number(current) });
}

function updateRefundStatus(req: Request, res: Response) {
  const { refundNo, status, remark } = req.body;
  const index = refundDataSource.findIndex((item) => item.refundNo === refundNo);
  if (index > -1) {
    refundDataSource[index].status = status;
    refundDataSource[index].remark = remark || '';
    refundDataSource[index].processTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
    if (status === 'completed') refundDataSource[index].completeTime = dayjs().format('YYYY-MM-DD HH:mm:ss');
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
