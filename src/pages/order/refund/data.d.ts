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
