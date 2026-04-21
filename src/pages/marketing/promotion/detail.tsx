import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from '@umijs/max';
import { Card, Descriptions, Steps, Table, Tag, Typography } from 'antd';
import dayjs from 'dayjs';
import React from 'react';
import type { PromotionListItem, PromotionRule } from './data.d';
import { queryPromotionDetail } from './service';

const { Title } = Typography;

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

const statusStepMap: Record<string, number> = {
  not_started: 0,
  ongoing: 1,
  ended: 2,
  closed: -1,
};

const PromotionDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') || '';

  const { data: promotionData, isLoading } = useQuery({
    queryKey: ['promotion-detail', id],
    queryFn: () => queryPromotionDetail(id).then((res) => res.data),
    enabled: !!id,
  });

  const promotion = promotionData as PromotionListItem | undefined;
  const currentStep = promotion ? (statusStepMap[promotion.status] ?? 0) : 0;

  const renderRuleValue = (record: PromotionListItem, rule: PromotionRule) => {
    if (record.promotionType === 'reduction') {
      return `减¥${rule.value}`;
    }
    const discount = rule.value > 10 ? rule.value / 10 : rule.value;
    return `打${discount.toFixed(1)}折`;
  };

  const ruleColumns = [
    {
      title: '门槛金额',
      dataIndex: 'threshold',
      render: (v: number) => `满¥${v}`,
    },
    {
      title: '优惠值',
      dataIndex: 'value',
      render: (_: number, record: PromotionRule) =>
        promotion && renderRuleValue(promotion, record),
    },
    {
      title: '规则描述',
      dataIndex: 'description',
    },
  ];

  const durationDays = promotion
    ? dayjs(promotion.endTime).diff(dayjs(promotion.startTime), 'day')
    : 0;

  return (
    <PageContainer
      title={`满减/满折详情 - ${promotion?.activityName || ''}`}
      loading={isLoading}
    >
      {/* 活动进度 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>活动进度</Title>
        {promotion?.status === 'closed' ? (
          <Steps
            current={0}
            status="error"
            items={[
              { title: '活动创建', description: promotion?.createTime || '-' },
              { title: '已关闭', description: promotion?.endTime || '-' },
            ]}
          />
        ) : (
          <Steps
            current={currentStep}
            items={[
              { title: '未开始', description: promotion?.createTime || '-' },
              { title: '进行中', description: promotion?.startTime || '-' },
              { title: '已结束', description: promotion?.endTime || '-' },
            ]}
          />
        )}
      </Card>

      {/* 活动信息 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>活动信息</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="活动名称">
            {promotion?.activityName}
          </Descriptions.Item>
          <Descriptions.Item label="类型">
            {promotion && typeMap[promotion.promotionType]}
          </Descriptions.Item>
          <Descriptions.Item label="适用范围">
            {promotion?.scope === 'all' ? '全场' : promotion?.scopeDetail || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="状态">
            {promotion && (
              <Tag color={statusMap[promotion.status]?.color}>
                {statusMap[promotion.status]?.text}
              </Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="开始时间">
            {promotion?.startTime}
          </Descriptions.Item>
          <Descriptions.Item label="结束时间">
            {promotion?.endTime}
          </Descriptions.Item>
          <Descriptions.Item label="创建时间">
            {promotion?.createTime}
          </Descriptions.Item>
          <Descriptions.Item label="备注">
            {promotion?.remark || '-'}
          </Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 优惠规则 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>优惠规则</Title>
        <Table
          columns={ruleColumns}
          dataSource={promotion?.rules || []}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 使用统计 */}
      <Card>
        <Title level={5}>使用统计</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="总使用次数">
            {promotion?.totalUsed || 0}
          </Descriptions.Item>
          <Descriptions.Item label="活动时长">{durationDays} 天</Descriptions.Item>
        </Descriptions>
      </Card>
    </PageContainer>
  );
};

export default PromotionDetail;
