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
      totalSold: products.reduce((sum: number, p: any) => sum + p.soldCount, 0),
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
          description: `满${threshold}打${(displayValue / 10).toFixed(1)}折`,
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
    status: 'not_started',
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
    status: 'not_started',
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
    status: 'not_started',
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
