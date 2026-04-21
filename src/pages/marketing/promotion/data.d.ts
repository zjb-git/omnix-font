/** 满减/满折活动状态 */
export type PromotionStatus = 'not_started' | 'ongoing' | 'ended' | 'closed';

/** 活动类型 */
export type PromotionType = 'reduction' | 'discount';

/** 优惠规则 */
export type PromotionRule = {
  id: string;
  threshold: number;
  value: number;
  description: string;
};

/** 满减/满折列表项 */
export type PromotionListItem = {
  id: string;
  activityName: string;
  promotionType: PromotionType;
  scope: 'all' | 'category';
  scopeDetail?: string;
  rules: PromotionRule[];
  startTime: string;
  endTime: string;
  status: PromotionStatus;
  totalUsed: number;
  createTime: string;
  remark?: string;
};

/** 满减/满折查询参数 */
export type PromotionListParams = {
  current?: number;
  pageSize?: number;
  activityName?: string;
  promotionType?: PromotionType | 'all';
  status?: PromotionStatus | 'all';
};

/** 满减/满折表单（新增/编辑） */
export type PromotionFormData = {
  activityName: string;
  promotionType: PromotionType;
  scope: 'all' | 'category';
  scopeDetail?: string;
  rules: PromotionRule[];
  startTime: string;
  endTime: string;
  remark?: string;
};
