# 营销中心 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** 在 Ant Design Pro 模板基础上搭建完整的营销中心模块，包含秒杀活动管理、优惠券管理、满减/满折活动管理三个子功能，每个子功能包含列表页（带新增/编辑弹窗）和详情页，使用 Mock 数据驱动开发。

**Architecture:** 遵循项目现有的 UmiJS 路由 + ProTable + React Query + Mock 模式。每个页面由 index.tsx（主组件）、detail.tsx（详情页）、service.ts（API）、data.d.ts（类型）组成，Mock 数据统一放在 `mock/marketing.ts`。

**Tech Stack:** UmiJS 4.x, Ant Design ProComponents (ProTable, PageContainer), React Query, TypeScript, antd (Modal, Form, Descriptions, Steps, Tag), Mock.js (Express 风格)

**IMPORTANT:** 严格参考 `src/pages/order/` 目录下已有的代码模式。Steps 组件必须用 `items` 属性（antd v5 不支持 Steps.Step 子组件）。

---

## File Structure

```
config/routes.ts                              # 新增营销中心路由
src/locales/zh-CN/menu.ts                     # 新增菜单翻译
src/pages/marketing/
├── seckill/
│   ├── index.tsx                             # 秒杀活动列表页（ProTable + Modal新增/编辑）
│   ├── detail.tsx                            # 秒杀活动详情页
│   ├── service.ts                            # 秒杀 API
│   └── data.d.ts                             # 秒杀类型定义
├── coupon/
│   ├── index.tsx                             # 优惠券列表页
│   ├── detail.tsx                            # 优惠券详情页
│   ├── service.ts                            # 优惠券 API
│   └── data.d.ts                             # 优惠券类型定义
└── promotion/
    ├── index.tsx                             # 满减/满折列表页
    ├── detail.tsx                            # 满减/满折详情页
    ├── service.ts                            # 满减/满折 API
    └── data.d.ts                             # 满减/满折类型定义
mock/marketing.ts                             # 营销中心 Mock 数据
```

---

### Task 1: 类型定义

**Files:**
- Create: `src/pages/marketing/seckill/data.d.ts`
- Create: `src/pages/marketing/coupon/data.d.ts`
- Create: `src/pages/marketing/promotion/data.d.ts`

- [ ] **Step 1: 创建秒杀活动类型文件**

```typescript
// src/pages/marketing/seckill/data.d.ts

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
```

- [ ] **Step 2: 创建优惠券类型文件**

```typescript
// src/pages/marketing/coupon/data.d.ts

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
```

- [ ] **Step 3: 创建满减/满折类型文件**

```typescript
// src/pages/marketing/promotion/data.d.ts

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
```

---

### Task 2: Mock 数据

**Files:**
- Create: `mock/marketing.ts`

- [ ] **Step 1: 创建营销中心 Mock 数据**

```typescript
// mock/marketing.ts
import type { Request, Response } from 'express';
import dayjs from 'dayjs';

// ============ 共用数据 ============
const productNames = [
  'iPhone 16 Pro Max 256GB', 'MacBook Air M4', 'AirPods Pro 3',
  'iPad Pro 13寸 M4', 'Apple Watch Ultra 3', '小米15 Ultra',
  '华为 Mate 70 Pro+', '三星 Galaxy S25 Ultra', 'Sony WH-1000XM6',
  'Nintendo Switch 2',
];
const skuNames = ['白色 128G', '黑色 256G', '金色 512G', '蓝色 1TB', '标准版', 'Pro 版'];

// ============ 秒杀活动 Mock ============
type SeckillStatus = 'not_started' | 'ongoing' | 'ended' | 'closed';
const seckillStatuses: SeckillStatus[] = ['not_started', 'ongoing', 'ended', 'closed'];

function genSeckills(count: number) {
  const list: any[] = [];
  for (let i = 0; i < count; i++) {
    const productCount = Math.floor(Math.random() * 3) + 1;
    const products = [];
    for (let j = 0; j < productCount; j++) {
      const originalPrice = Math.floor(Math.random() * 8000) + 100;
      const seckillPrice = Math.floor(originalPrice * (0.3 + Math.random() * 0.4));
      const totalStock = Math.floor(Math.random() * 500) + 50;
      const soldCount = Math.floor(Math.random() * totalStock);
      products.push({
        id: `sp_${i}_${j}`,
        productName: productNames[Math.floor(Math.random() * productNames.length)],
        productImage: `https://picsum.photos/seed/seckill${i}${j}/100/100`,
        skuName: skuNames[Math.floor(Math.random() * skuNames.length)],
        originalPrice,
        seckillPrice,
        totalStock,
        availableStock: totalStock - soldCount,
        soldCount,
        purchaseLimit: Math.floor(Math.random() * 3) + 1,
      });
    }
    const status = seckillStatuses[Math.floor(Math.random() * seckillStatuses.length)];
    const createDate = dayjs().subtract(Math.floor(Math.random() * 30), 'day');
    const startTime = dayjs(createDate).add(Math.floor(Math.random() * 5), 'day');
    const endTime = dayjs(startTime).add(Math.floor(Math.random() * 3) + 1, 'day');

    list.push({
      id: `seckill_${1000 + i}`,
      activityName: `${['限时秒杀', '超级闪购', '整点秒杀', '特价抢购'][Math.floor(Math.random() * 4)]}第${i + 1}期`,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      status,
      products,
      totalSold: products.reduce((sum, p) => sum + p.soldCount, 0),
      createTime: createDate.format('YYYY-MM-DD HH:mm:ss'),
      remark: Math.random() > 0.7 ? '热卖活动' : '',
    });
  }
  return list;
}

const seckillDataSource = genSeckills(35);

// ============ 优惠券 Mock ============
type CouponStatus = 'not_started' | 'ongoing' | 'expired' | 'closed';
type CouponType = 'fixed' | 'percent' | 'free_shipping';
const couponStatuses: CouponStatus[] = ['not_started', 'ongoing', 'expired', 'closed'];
const couponTypes: CouponType[] = ['fixed', 'percent', 'free_shipping'];
const couponNames = ['新人专享券', '满减优惠券', '折扣券', '包邮券', '节日特惠券', '会员专属券', '限时抢券'];

function genCoupons(count: number) {
  const list: any[] = [];
  for (let i = 0; i < count; i++) {
    const couponType = couponTypes[Math.floor(Math.random() * couponTypes.length)];
    const totalCount = Math.floor(Math.random() * 1000) + 100;
    const claimedCount = Math.floor(Math.random() * totalCount);
    const usedCount = Math.floor(Math.random() * claimedCount);
    const status = couponStatuses[Math.floor(Math.random() * couponStatuses.length)];
    const createDate = dayjs().subtract(Math.floor(Math.random() * 60), 'day');
    const startTime = dayjs(createDate).add(Math.floor(Math.random() * 5), 'day');
    const endTime = dayjs(startTime).add(Math.floor(Math.random() * 30) + 7, 'day');

    let value: number;
    let minAmount: number;
    if (couponType === 'fixed') {
      value = [10, 20, 50, 100, 200][Math.floor(Math.random() * 5)];
      minAmount = [0, 50, 100, 200, 500][Math.floor(Math.random() * 5)];
    } else if (couponType === 'percent') {
      value = [95, 9, 85, 8, 75][Math.floor(Math.random() * 5)];
      minAmount = [100, 200, 500][Math.floor(Math.random() * 3)];
    } else {
      value = 0;
      minAmount = [0, 99, 199][Math.floor(Math.random() * 3)];
    }

    list.push({
      id: `coupon_${2000 + i}`,
      couponName: couponNames[Math.floor(Math.random() * couponNames.length)] + `${String.fromCharCode(65 + (i % 26))}`,
      couponType,
      value,
      minAmount,
      totalCount,
      claimedCount,
      usedCount,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      status,
      perLimit: Math.floor(Math.random() * 3) + 1,
      validityDays: Math.random() > 0.5 ? Math.floor(Math.random() * 30) + 7 : undefined,
      createTime: createDate.format('YYYY-MM-DD HH:mm:ss'),
      remark: Math.random() > 0.7 ? '限量发放' : '',
    });
  }
  return list;
}

const couponDataSource = genCoupons(48);

// ============ 满减/满折 Mock ============
type PromotionStatus = 'not_started' | 'ongoing' | 'ended' | 'closed';
type PromotionType = 'reduction' | 'discount';
const promotionStatuses: PromotionStatus[] = ['not_started', 'ongoing', 'ended', 'closed'];
const promotionTypes: PromotionType[] = ['reduction', 'discount'];

function genPromotions(count: number) {
  const list: any[] = [];
  for (let i = 0; i < count; i++) {
    const promotionType = promotionTypes[Math.floor(Math.random() * promotionTypes.length)];
    const ruleCount = Math.floor(Math.random() * 3) + 1;
    const rules: any[] = [];
    for (let j = 0; j < ruleCount; j++) {
      const threshold = [50, 100, 200, 300, 500, 1000][j % 6];
      if (promotionType === 'reduction') {
        const value = [10, 20, 30, 50, 80, 150][j % 6];
        rules.push({
          id: `rule_${i}_${j}`,
          threshold,
          value,
          description: `满${threshold}减${value}`,
        });
      } else {
        const value = [95, 9, 85, 8, 75, 7][j % 6];
        const displayValue = value > 10 ? value : value * 10;
        rules.push({
          id: `rule_${i}_${j}`,
          threshold,
          value,
          description: `满${threshold}打${displayValue / 10}折`,
        });
      }
    }
    const status = promotionStatuses[Math.floor(Math.random() * promotionStatuses.length)];
    const scope = Math.random() > 0.5 ? 'all' : 'category';
    const createDate = dayjs().subtract(Math.floor(Math.random() * 30), 'day');
    const startTime = dayjs(createDate).add(Math.floor(Math.random() * 5), 'day');
    const endTime = dayjs(startTime).add(Math.floor(Math.random() * 14) + 3, 'day');

    list.push({
      id: `promo_${3000 + i}`,
      activityName: `${promotionType === 'reduction' ? '满减' : '满折'}活动第${i + 1}期`,
      promotionType,
      scope,
      scopeDetail: scope === 'category' ? ['数码产品', '服装鞋包', '食品饮料', '美妆护肤'][Math.floor(Math.random() * 4)] : undefined,
      rules,
      startTime: startTime.format('YYYY-MM-DD HH:mm:ss'),
      endTime: endTime.format('YYYY-MM-DD HH:mm:ss'),
      status,
      totalUsed: Math.floor(Math.random() * 500),
      createTime: createDate.format('YYYY-MM-DD HH:mm:ss'),
      remark: Math.random() > 0.7 ? '全场参与' : '',
    });
  }
  return list;
}

const promotionDataSource = genPromotions(28);

// ============ Handlers ============

// 秒杀活动
function getSeckillList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, activityName, status } = req.query;
  let dataSource = [...seckillDataSource];
  if (activityName) dataSource = dataSource.filter((item) => item.activityName.includes(activityName as string));
  if (status && status !== 'all') dataSource = dataSource.filter((item) => item.status === status);
  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);
  res.json({ data: dataSource.slice(start, end), total: dataSource.length, success: true, pageSize: Number(pageSize), current: Number(current) });
}

function getSeckillDetail(req: Request, res: Response) {
  const { id } = req.query;
  const item = seckillDataSource.find((d) => d.id === id);
  if (item) {
    res.json({ data: item, success: true });
  } else {
    res.json({ data: null, success: false, errorMessage: '活动不存在' });
  }
}

function createSeckill(req: Request, res: Response) {
  const body = req.body;
  const newItem = {
    id: `seckill_${1000 + seckillDataSource.length}`,
    ...body,
    status: 'not_started' as const,
    totalSold: 0,
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  };
  seckillDataSource.unshift(newItem);
  res.json({ success: true, data: newItem });
}

function updateSeckill(req: Request, res: Response) {
  const { id, ...rest } = req.body;
  const index = seckillDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    seckillDataSource[index] = { ...seckillDataSource[index], ...rest };
    res.json({ success: true, data: seckillDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '活动不存在' });
  }
}

function updateSeckillStatus(req: Request, res: Response) {
  const { id, status } = req.body;
  const index = seckillDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    seckillDataSource[index].status = status;
    res.json({ success: true, data: seckillDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '活动不存在' });
  }
}

// 优惠券
function getCouponList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, couponName, couponType, status } = req.query;
  let dataSource = [...couponDataSource];
  if (couponName) dataSource = dataSource.filter((item) => item.couponName.includes(couponName as string));
  if (couponType && couponType !== 'all') dataSource = dataSource.filter((item) => item.couponType === couponType);
  if (status && status !== 'all') dataSource = dataSource.filter((item) => item.status === status);
  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);
  res.json({ data: dataSource.slice(start, end), total: dataSource.length, success: true, pageSize: Number(pageSize), current: Number(current) });
}

function getCouponDetail(req: Request, res: Response) {
  const { id } = req.query;
  const item = couponDataSource.find((d) => d.id === id);
  if (item) {
    res.json({ data: item, success: true });
  } else {
    res.json({ data: null, success: false, errorMessage: '优惠券不存在' });
  }
}

function createCoupon(req: Request, res: Response) {
  const body = req.body;
  const newItem = {
    id: `coupon_${2000 + couponDataSource.length}`,
    ...body,
    claimedCount: 0,
    usedCount: 0,
    status: 'not_started' as const,
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  };
  couponDataSource.unshift(newItem);
  res.json({ success: true, data: newItem });
}

function updateCoupon(req: Request, res: Response) {
  const { id, ...rest } = req.body;
  const index = couponDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    couponDataSource[index] = { ...couponDataSource[index], ...rest };
    res.json({ success: true, data: couponDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '优惠券不存在' });
  }
}

function updateCouponStatus(req: Request, res: Response) {
  const { id, status } = req.body;
  const index = couponDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    couponDataSource[index].status = status;
    res.json({ success: true, data: couponDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '优惠券不存在' });
  }
}

// 满减/满折
function getPromotionList(req: Request, res: Response) {
  const { current = 1, pageSize = 10, activityName, promotionType, status } = req.query;
  let dataSource = [...promotionDataSource];
  if (activityName) dataSource = dataSource.filter((item) => item.activityName.includes(activityName as string));
  if (promotionType && promotionType !== 'all') dataSource = dataSource.filter((item) => item.promotionType === promotionType);
  if (status && status !== 'all') dataSource = dataSource.filter((item) => item.status === status);
  const start = ((current as number) - 1) * (pageSize as number);
  const end = (current as number) * (pageSize as number);
  res.json({ data: dataSource.slice(start, end), total: dataSource.length, success: true, pageSize: Number(pageSize), current: Number(current) });
}

function getPromotionDetail(req: Request, res: Response) {
  const { id } = req.query;
  const item = promotionDataSource.find((d) => d.id === id);
  if (item) {
    res.json({ data: item, success: true });
  } else {
    res.json({ data: null, success: false, errorMessage: '活动不存在' });
  }
}

function createPromotion(req: Request, res: Response) {
  const body = req.body;
  const newItem = {
    id: `promo_${3000 + promotionDataSource.length}`,
    ...body,
    status: 'not_started' as const,
    totalUsed: 0,
    createTime: dayjs().format('YYYY-MM-DD HH:mm:ss'),
  };
  promotionDataSource.unshift(newItem);
  res.json({ success: true, data: newItem });
}

function updatePromotion(req: Request, res: Response) {
  const { id, ...rest } = req.body;
  const index = promotionDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    promotionDataSource[index] = { ...promotionDataSource[index], ...rest };
    res.json({ success: true, data: promotionDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '活动不存在' });
  }
}

function updatePromotionStatus(req: Request, res: Response) {
  const { id, status } = req.body;
  const index = promotionDataSource.findIndex((d) => d.id === id);
  if (index > -1) {
    promotionDataSource[index].status = status;
    res.json({ success: true, data: promotionDataSource[index] });
  } else {
    res.json({ success: false, errorMessage: '活动不存在' });
  }
}

export default {
  // 秒杀活动
  'GET /api/marketing/seckill/list': getSeckillList,
  'GET /api/marketing/seckill/detail': getSeckillDetail,
  'POST /api/marketing/seckill/create': createSeckill,
  'POST /api/marketing/seckill/update': updateSeckill,
  'POST /api/marketing/seckill/updateStatus': updateSeckillStatus,
  // 优惠券
  'GET /api/marketing/coupon/list': getCouponList,
  'GET /api/marketing/coupon/detail': getCouponDetail,
  'POST /api/marketing/coupon/create': createCoupon,
  'POST /api/marketing/coupon/update': updateCoupon,
  'POST /api/marketing/coupon/updateStatus': updateCouponStatus,
  // 满减/满折
  'GET /api/marketing/promotion/list': getPromotionList,
  'GET /api/marketing/promotion/detail': getPromotionDetail,
  'POST /api/marketing/promotion/create': createPromotion,
  'POST /api/marketing/promotion/update': updatePromotion,
  'POST /api/marketing/promotion/updateStatus': updatePromotionStatus,
};
```

---

### Task 3: 秒杀活动模块

**Files:**
- Create: `src/pages/marketing/seckill/service.ts`
- Create: `src/pages/marketing/seckill/index.tsx`
- Create: `src/pages/marketing/seckill/detail.tsx`

- [ ] **Step 1: 创建秒杀活动服务层**

```typescript
// src/pages/marketing/seckill/service.ts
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
```

- [ ] **Step 2: 创建秒杀活动列表页**

参考 `src/pages/order/list/index.tsx` 的代码模式。关键点：

1. 使用 `ProTable` + `useRef<ActionType>`
2. 使用 `useMutation` 处理状态变更和创建/编辑
3. 使用 `Modal.confirm` 做关闭确认
4. 状态映射用 `statusMap: Record<string, { color: string; text: string }>`
5. 新增/编辑使用 `Modal` + `Form`（`ModalForm` from ProComponents 或 antd 原生 Form + Modal）

**状态映射：**
```typescript
const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  closed: { color: 'error', text: '已关闭' },
};
```

**列表列定义：**
- 活动名称（activityName, 支持搜索）
- 开始时间（startTime, valueType: 'dateTime'）
- 结束时间（endTime, valueType: 'dateTime'）
- 状态（status, valueEnum + Tag 渲染, 支持筛选）
- 商品数量（search: false, render: `record.products.length`）
- 已售总数（totalSold, search: false）
- 创建时间（createTime, valueType: 'dateTime', search: false）
- 操作（详情链接 + 关闭按钮，仅 ongoing/not_started 状态可关闭）

**新增/编辑弹窗：**
- 使用 antd `Modal` + `Form`
- 表单字段：活动名称（Input）、活动时间（DatePicker.RangePicker）、备注（Input.TextArea）
- 编辑时回填数据

**顶部按钮：** 「新增活动」按钮

- [ ] **Step 3: 创建秒杀活动详情页**

参考 `src/pages/order/detail/index.tsx` 的代码模式。关键点：

1. 使用 `useSearchParams` 获取 URL 参数 `id`
2. 使用 `useQuery` 获取详情数据
3. 使用 `Steps` 组件（**必须用 `items` 属性**）显示活动进度
4. 使用 `Descriptions` 显示基本信息
5. 使用 `Table` 显示商品列表

**页面结构：**
- 活动进度 Steps（未开始 → 进行中 → 已结束；已关闭用 error 状态）
- 活动信息 Card（Descriptions: 活动名称、状态、时间、备注）
- 商品列表 Card（Table: 商品图片+名称、SKU、原价、秒杀价、总库存、已售、限购数）
- 数据统计 Card（Descriptions: 总商品数、总库存、已售总数、售罄率）

---

### Task 4: 优惠券模块

**Files:**
- Create: `src/pages/marketing/coupon/service.ts`
- Create: `src/pages/marketing/coupon/index.tsx`
- Create: `src/pages/marketing/coupon/detail.tsx`

- [ ] **Step 1: 创建优惠券服务层**

```typescript
// src/pages/marketing/coupon/service.ts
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
```

- [ ] **Step 2: 创建优惠券列表页**

参考订单列表页模式。

**状态映射：**
```typescript
const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  expired: { color: 'default', text: '已过期' },
  closed: { color: 'error', text: '已关闭' },
};

const typeMap: Record<string, string> = {
  fixed: '满减券',
  percent: '折扣券',
  free_shipping: '包邮券',
};
```

**列表列定义：**
- 券名称（couponName, 支持搜索）
- 类型（couponType, render 用 typeMap 显示中文, 支持筛选）
- 面额/折扣（search: false, render: fixed 显示 `¥${value}`, percent 显示 `${value/10}折`, free_shipping 显示 `包邮`）
- 最低消费（minAmount, search: false, render: `满¥${minAmount}`）
- 发放/已领/已使用（search: false, render: `${totalCount} / ${claimedCount} / ${usedCount}`）
- 有效期（search: false, render: `${startTime} ~ ${endTime}`）
- 状态（status, valueEnum + Tag 渲染, 支持筛选）
- 操作（详情链接 + 关闭按钮）

**新增/编辑弹窗：**
- 表单字段：券名称（Input）、类型（Select: fixed/percent/free_shipping）、面额/折扣值（InputNumber）、最低消费金额（InputNumber）、发放总量（InputNumber）、每人限领（InputNumber）、有效期（DatePicker.RangePicker）、备注（Input.TextArea）
- 面额/折扣值的 label 根据类型动态变化

- [ ] **Step 3: 创建优惠券详情页**

参考订单详情页模式。

**页面结构：**
- 优惠券信息 Card（Descriptions: 券名称、类型、面额/折扣、最低消费、发放总量、每人限领、有效期、状态、备注）
- 使用统计 Card（Descriptions: 发放总量、已领取、已使用、领取率、使用率、剩余数量）
- 有效期信息（使用率用 Progress 进度条展示）

---

### Task 5: 满减/满折模块

**Files:**
- Create: `src/pages/marketing/promotion/service.ts`
- Create: `src/pages/marketing/promotion/index.tsx`
- Create: `src/pages/marketing/promotion/detail.tsx`

- [ ] **Step 1: 创建满减/满折服务层**

```typescript
// src/pages/marketing/promotion/service.ts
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
```

- [ ] **Step 2: 创建满减/满折列表页**

参考订单列表页模式。

**状态映射：**
```typescript
const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  closed: { color: 'error', text: '已关闭' },
};

const typeMap: Record<string, string> = {
  reduction: '满减',
  discount: '满折',
};
```

**列表列定义：**
- 活动名称（activityName, 支持搜索）
- 类型（promotionType, render 用 typeMap 显示中文, 支持筛选）
- 优惠规则（search: false, render: 用 Tag 列展示每条规则的 description）
- 适用范围（search: false, render: scope === 'all' ? '全场' : scopeDetail）
- 活动时间（search: false, render: `${startTime} ~ ${endTime}`）
- 状态（status, valueEnum + Tag 渲染, 支持筛选）
- 使用次数（totalUsed, search: false）
- 操作（详情链接 + 关闭按钮）

**新增/编辑弹窗：**
- 表单字段：活动名称（Input）、类型（Select: reduction/discount）、适用范围（Radio: all/category）、指定分类（Input, 当 scope=category 时显示）、活动规则（动态表单列表，每项含门槛金额 InputNumber + 优惠值 InputNumber，支持增删行）、有效期（DatePicker.RangePicker）、备注（Input.TextArea）

- [ ] **Step 3: 创建满减/满折详情页**

参考订单详情页模式。

**页面结构：**
- 活动进度 Steps（未开始 → 进行中 → 已结束；已关闭用 error 状态）
- 活动信息 Card（Descriptions: 活动名称、类型、适用范围、状态、时间、备注）
- 优惠规则 Card（Table: 门槛金额、优惠值、规则描述）
- 使用统计 Card（Descriptions: 总使用次数、活动时长）

---

### Task 6: 路由与菜单配置

**Files:**
- Modify: `config/routes.ts`
- Modify: `src/locales/zh-CN/menu.ts`

- [ ] **Step 1: 在 routes.ts 中新增营销中心路由**

在 `config/routes.ts` 文件中，在订单中心路由块之后、`/` redirect 之前添加营销中心路由块：

```typescript
{
  path: '/marketing',
  name: 'marketing',
  icon: 'gift',
  routes: [
    {
      path: '/marketing',
      redirect: '/marketing/seckill',
    },
    {
      name: 'marketing-seckill',
      icon: 'thunderbolt',
      path: '/marketing/seckill',
      component: './marketing/seckill',
    },
    {
      name: 'marketing-seckill-detail',
      path: '/marketing/seckill/detail',
      component: './marketing/seckill/detail',
      hideInMenu: true,
    },
    {
      name: 'marketing-coupon',
      icon: 'tag',
      path: '/marketing/coupon',
      component: './marketing/coupon',
    },
    {
      name: 'marketing-coupon-detail',
      path: '/marketing/coupon/detail',
      component: './marketing/coupon/detail',
      hideInMenu: true,
    },
    {
      name: 'marketing-promotion',
      icon: 'percentage',
      path: '/marketing/promotion',
      component: './marketing/promotion',
    },
    {
      name: 'marketing-promotion-detail',
      path: '/marketing/promotion/detail',
      component: './marketing/promotion/detail',
      hideInMenu: true,
    },
  ],
},
```

- [ ] **Step 2: 在 menu.ts 中新增翻译**

在 `src/locales/zh-CN/menu.ts` 文件末尾的 `}` 之前添加：

```typescript
'menu.marketing': '营销中心',
'menu.marketing.marketing-seckill': '秒杀活动',
'menu.marketing.marketing-seckill-detail': '秒杀活动详情',
'menu.marketing.marketing-coupon': '优惠券管理',
'menu.marketing.marketing-coupon-detail': '优惠券详情',
'menu.marketing.marketing-promotion': '满减/满折',
'menu.marketing.marketing-promotion-detail': '满减/满折详情',
```

---

### Task 7: 验证与提交

- [ ] **Step 1: 清除缓存并启动开发服务器验证**

```bash
rm -rf src/.umi
pnpm start
```

验证清单：
1. 访问 http://localhost:8000 登录后，左侧菜单出现「营销中心」
2. 营销中心下有三个子菜单：秒杀活动、优惠券管理、满减/满折
3. 秒杀活动列表能加载 Mock 数据，搜索和状态筛选正常
4. 点击「新增活动」弹窗正常
5. 点击活动名称跳转详情页，显示活动进度、信息、商品列表
6. 优惠券列表能加载 Mock 数据，类型和状态筛选正常
7. 点击「新增优惠券」弹窗正常
8. 优惠券详情页显示信息和使用统计
9. 满减/满折列表能加载 Mock 数据，类型和状态筛选正常
10. 满减/满折详情页显示规则和使用统计

- [ ] **Step 2: 提交代码**

```bash
git add config/routes.ts src/locales/zh-CN/menu.ts src/pages/marketing/ mock/marketing.ts
git commit -m "feat: add marketing center module (seckill, coupon, promotion)"
```
