import { request } from '@umijs/max';
import type { OrderListItem } from '../list/data.d';

/** 查询订单详情 */
export async function queryOrderDetail(
  orderNo: string,
): Promise<{ data: OrderListItem; success: boolean }> {
  return request('/api/order/detail', { params: { orderNo } });
}
