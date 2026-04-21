import { request } from '@umijs/max';
import type { PromotionListItem, PromotionListParams, PromotionFormData } from './data.d';

/** 查询满减/满折列表 */
export async function queryPromotionList(
  params: PromotionListParams,
): Promise<{ data: PromotionListItem[]; total: number; success: boolean }> {
  return request('/api/marketing/promotion/list', { params });
}

/** 查询满减/满折详情 */
export async function queryPromotionDetail(
  id: string,
): Promise<{ data: PromotionListItem; success: boolean }> {
  return request('/api/marketing/promotion/detail', { params: { id } });
}

/** 创建满减/满折活动 */
export async function createPromotion(
  data: PromotionFormData,
): Promise<{ success: boolean; data?: PromotionListItem }> {
  return request('/api/marketing/promotion/create', { method: 'POST', data });
}

/** 更新满减/满折活动 */
export async function updatePromotion(
  data: PromotionFormData & { id: string },
): Promise<{ success: boolean; data?: PromotionListItem }> {
  return request('/api/marketing/promotion/update', { method: 'POST', data });
}

/** 更新满减/满折活动状态 */
export async function updatePromotionStatus(params: {
  id: string;
  status: string;
}): Promise<{ success: boolean; data?: PromotionListItem }> {
  return request('/api/marketing/promotion/updateStatus', {
    method: 'POST',
    data: params,
  });
}
