import { request } from '@umijs/max';
import type { SeckillListItem, SeckillListParams, SeckillFormData } from './data.d';

/** 查询秒杀活动列表 */
export async function querySeckillList(
  params: SeckillListParams,
): Promise<{ data: SeckillListItem[]; total: number; success: boolean }> {
  return request('/api/marketing/seckill/list', { params });
}

/** 查询秒杀活动详情 */
export async function querySeckillDetail(
  id: string,
): Promise<{ data: SeckillListItem; success: boolean }> {
  return request('/api/marketing/seckill/detail', { params: { id } });
}

/** 创建秒杀活动 */
export async function createSeckill(
  data: SeckillFormData,
): Promise<{ success: boolean; data?: SeckillListItem }> {
  return request('/api/marketing/seckill/create', { method: 'POST', data });
}

/** 更新秒杀活动 */
export async function updateSeckill(
  data: SeckillFormData & { id: string },
): Promise<{ success: boolean; data?: SeckillListItem }> {
  return request('/api/marketing/seckill/update', { method: 'POST', data });
}

/** 更新秒杀活动状态 */
export async function updateSeckillStatus(params: {
  id: string;
  status: string;
}): Promise<{ success: boolean; data?: SeckillListItem }> {
  return request('/api/marketing/seckill/updateStatus', {
    method: 'POST',
    data: params,
  });
}
