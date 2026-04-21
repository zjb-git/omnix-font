/** 秒杀活动状态 */
export type SeckillStatus = 'not_started' | 'ongoing' | 'ended' | 'closed';

/** 秒杀商品 */
export type SeckillProduct = {
  id: string;
  productName: string;
  productImage: string;
  skuName: string;
  originalPrice: number;
  seckillPrice: number;
  totalStock: number;
  availableStock: number;
  soldCount: number;
  purchaseLimit: number;
};

/** 秒杀活动列表项 */
export type SeckillListItem = {
  id: string;
  activityName: string;
  startTime: string;
  endTime: string;
  status: SeckillStatus;
  products: SeckillProduct[];
  totalSold: number;
  createTime: string;
  remark?: string;
};

/** 秒杀活动查询参数 */
export type SeckillListParams = {
  current?: number;
  pageSize?: number;
  activityName?: string;
  status?: SeckillStatus | 'all';
  startTime?: string;
  endTime?: string;
};

/** 秒杀活动表单（新增/编辑） */
export type SeckillFormData = {
  activityName: string;
  startTime: string;
  endTime: string;
  remark?: string;
  products: SeckillProduct[];
};
