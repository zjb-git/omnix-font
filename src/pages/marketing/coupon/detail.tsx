import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from '@umijs/max';
import { Card, Descriptions, Progress, Tag, Typography } from 'antd';
import React from 'react';
import type { CouponListItem } from './data.d';
import { queryCouponDetail } from './service';

const { Title } = Typography;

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

const CouponDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') || '';

  const { data: couponData, isLoading } = useQuery({
    queryKey: ['coupon-detail', id],
    queryFn: () => queryCouponDetail(id).then((res) => res.data),
    enabled: !!id,
  });

  const coupon = couponData as CouponListItem | undefined;

  const renderValue = (record: CouponListItem) => {
    if (record.couponType === 'fixed') return `¥${record.value}`;
    if (record.couponType === 'percent') {
      const discount = record.value > 10 ? record.value / 10 : record.value;
      return `${discount.toFixed(1)}折`;
    }
    return '包邮';
  };

  const claimedRate = coupon && coupon.totalCount > 0
    ? ((coupon.claimedCount / coupon.totalCount) * 100).toFixed(1)
    : '0';
  const usedRate = coupon && coupon.claimedCount > 0
    ? ((coupon.usedCount / coupon.claimedCount) * 100).toFixed(1)
    : '0';

  return (
    <PageContainer title={`优惠券详情 - ${coupon?.couponName || ''}`} loading={isLoading}>
      {/* 优惠券信息 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>优惠券信息</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="券名称">{coupon?.couponName}</Descriptions.Item>
          <Descriptions.Item label="类型">
            {coupon && typeMap[coupon.couponType]}
          </Descriptions.Item>
          <Descriptions.Item label="面额/折扣">
            {coupon && renderValue(coupon)}
          </Descriptions.Item>
          <Descriptions.Item label="最低消费">
            {coupon && (coupon.minAmount > 0 ? `满¥${coupon.minAmount}` : '无门槛')}
          </Descriptions.Item>
          <Descriptions.Item label="发放总量">{coupon?.totalCount}</Descriptions.Item>
          <Descriptions.Item label="每人限领">{coupon?.perLimit}</Descriptions.Item>
          <Descriptions.Item label="有效期" span={2}>
            {coupon && `${coupon.startTime} ~ ${coupon.endTime}`}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            {coupon && (
              <Tag color={statusMap[coupon.status]?.color}>
                {statusMap[coupon.status]?.text}
              </Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="备注">{coupon?.remark || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 使用统计 */}
      <Card>
        <Title level={5}>使用统计</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="发放总量">{coupon?.totalCount}</Descriptions.Item>
          <Descriptions.Item label="已领取">{coupon?.claimedCount}</Descriptions.Item>
          <Descriptions.Item label="已使用">{coupon?.usedCount}</Descriptions.Item>
          <Descriptions.Item label="剩余数量">
            {coupon && coupon.totalCount - coupon.claimedCount}
          </Descriptions.Item>
          <Descriptions.Item label="领取率">
            {claimedRate}%
          </Descriptions.Item>
          <Descriptions.Item label="使用率">
            {usedRate}%
          </Descriptions.Item>
        </Descriptions>
        <div style={{ marginTop: 24 }}>
          <div style={{ marginBottom: 8 }}>使用率进度</div>
          <Progress
            percent={Number(usedRate)}
            status={Number(usedRate) > 80 ? 'exception' : 'active'}
          />
        </div>
      </Card>
    </PageContainer>
  );
};

export default CouponDetail;
