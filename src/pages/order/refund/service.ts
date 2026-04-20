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
