import { request } from '@umijs/max';
import type { CouponListItem, CouponListParams, CouponFormData } from './data.d';

/** 查询优惠券列表 */
export async function queryCouponList(
  params: CouponListParams,
): Promise<{ data: CouponListItem[]; total: number; success: boolean }> {
  return request('/api/marketing/coupon/list', { params });
}

/** 查询优惠券详情 */
export async function queryCouponDetail(
  id: string,
): Promise<{ data: CouponListItem; success: boolean }> {
  return request('/api/marketing/coupon/detail', { params: { id } });
}

/** 创建优惠券 */
export async function createCoupon(
  data: CouponFormData,
): Promise<{ success: boolean; data?: CouponListItem }> {
  return request('/api/marketing/coupon/create', { method: 'POST', data });
}

/** 更新优惠券 */
export async function updateCoupon(
  data: CouponFormData & { id: string },
): Promise<{ success: boolean; data?: CouponListItem }> {
  return request('/api/marketing/coupon/update', { method: 'POST', data });
}

/** 更新优惠券状态 */
export async function updateCouponStatus(params: {
  id: string;
  status: string;
}): Promise<{ success: boolean; data?: CouponListItem }> {
  return request('/api/marketing/coupon/updateStatus', {
    method: 'POST',
    data: params,
  });
}
