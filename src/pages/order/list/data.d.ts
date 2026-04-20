/** 订单状态 */
export type OrderStatus =
  | 'pending'
  | 'paid'
  | 'shipped'
  | 'completed'
  | 'cancelled'
  | 'refunding'
  | 'refunded';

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
