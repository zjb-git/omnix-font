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
