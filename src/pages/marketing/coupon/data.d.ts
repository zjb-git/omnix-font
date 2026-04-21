/** 优惠券状态 */
export type CouponStatus = 'not_started' | 'ongoing' | 'expired' | 'closed';

/** 优惠券类型 */
export type CouponType = 'fixed' | 'percent' | 'free_shipping';

/** 优惠券列表项 */
export type CouponListItem = {
  id: string;
  couponName: string;
  couponType: CouponType;
  value: number;
  minAmount: number;
  totalCount: number;
  claimedCount: number;
  usedCount: number;
  startTime: string;
  endTime: string;
  status: CouponStatus;
  perLimit: number;
  validityDays?: number;
  createTime: string;
  remark?: string;
};

/** 优惠券查询参数 */
export type CouponListParams = {
  current?: number;
  pageSize?: number;
  couponName?: string;
  couponType?: CouponType | 'all';
  status?: CouponStatus | 'all';
};

/** 优惠券表单（新增/编辑） */
export type CouponFormData = {
  couponName: string;
  couponType: CouponType;
  value: number;
  minAmount: number;
  totalCount: number;
  perLimit: number;
  startTime: string;
  endTime: string;
  remark?: string;
};
