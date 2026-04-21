import { PageContainer } from '@ant-design/pro-components';
import { useQuery } from '@tanstack/react-query';
import { useSearchParams } from '@umijs/max';
import { Card, Descriptions, Image, Steps, Table, Tag, Typography } from 'antd';
import React from 'react';
import type { SeckillListItem, SeckillProduct } from './data.d';
import { querySeckillDetail } from './service';

const { Title } = Typography;

const statusMap: Record<string, { color: string; text: string }> = {
  not_started: { color: 'default', text: '未开始' },
  ongoing: { color: 'processing', text: '进行中' },
  ended: { color: 'default', text: '已结束' },
  closed: { color: 'error', text: '已关闭' },
};

const statusStepMap: Record<string, number> = {
  not_started: 0,
  ongoing: 1,
  ended: 2,
  closed: -1,
};

const SeckillDetail: React.FC = () => {
  const [searchParams] = useSearchParams();
  const id = searchParams.get('id') || '';

  const { data: activityData, isLoading } = useQuery({
    queryKey: ['seckill-detail', id],
    queryFn: () => querySeckillDetail(id).then((res) => res.data),
    enabled: !!id,
  });

  const activity = activityData as SeckillListItem | undefined;
  const currentStep = activity ? (statusStepMap[activity.status] ?? 0) : 0;

  const productColumns = [
    {
      title: '商品',
      dataIndex: 'productName',
      render: (_: string, record: SeckillProduct) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Image src={record.productImage} width={50} height={50} style={{ borderRadius: 4 }} />
          <div>
            <div>{record.productName}</div>
            <div style={{ color: '#999', fontSize: 12 }}>{record.skuName}</div>
          </div>
        </div>
      ),
    },
    {
      title: '原价',
      dataIndex: 'originalPrice',
      render: (v: number) => `¥${v.toFixed(2)}`,
    },
    {
      title: '秒杀价',
      dataIndex: 'seckillPrice',
      render: (v: number) => (
        <span style={{ color: '#f50', fontWeight: 'bold' }}>¥{v.toFixed(2)}</span>
      ),
    },
    {
      title: '总库存',
      dataIndex: 'totalStock',
    },
    {
      title: '已售',
      dataIndex: 'soldCount',
    },
    {
      title: '限购数',
      dataIndex: 'purchaseLimit',
    },
  ];

  const totalStock = activity?.products.reduce((sum, p) => sum + p.totalStock, 0) || 0;
  const totalSold = activity?.totalSold || 0;
  const soldRate = totalStock > 0 ? ((totalSold / totalStock) * 100).toFixed(1) : '0';

  return (
    <PageContainer title={`秒杀活动详情 - ${activity?.activityName || ''}`} loading={isLoading}>
      {/* 活动进度 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>活动进度</Title>
        {activity?.status === 'closed' ? (
          <Steps
            current={0}
            status="error"
            items={[
              { title: '活动创建', description: activity?.createTime || '-' },
              { title: '已关闭', description: activity?.endTime || '-' },
            ]}
          />
        ) : (
          <Steps
            current={currentStep}
            items={[
              { title: '未开始', description: activity?.createTime || '-' },
              { title: '进行中', description: activity?.startTime || '-' },
              { title: '已结束', description: activity?.endTime || '-' },
            ]}
          />
        )}
      </Card>

      {/* 活动信息 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>活动信息</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="活动名称">{activity?.activityName}</Descriptions.Item>
          <Descriptions.Item label="状态">
            {activity && (
              <Tag color={statusMap[activity.status]?.color}>
                {statusMap[activity.status]?.text}
              </Tag>
            )}
          </Descriptions.Item>
          <Descriptions.Item label="开始时间">{activity?.startTime}</Descriptions.Item>
          <Descriptions.Item label="结束时间">{activity?.endTime}</Descriptions.Item>
          <Descriptions.Item label="创建时间">{activity?.createTime}</Descriptions.Item>
          <Descriptions.Item label="备注">{activity?.remark || '-'}</Descriptions.Item>
        </Descriptions>
      </Card>

      {/* 商品列表 */}
      <Card style={{ marginBottom: 24 }}>
        <Title level={5}>商品列表</Title>
        <Table
          columns={productColumns}
          dataSource={activity?.products || []}
          rowKey="id"
          pagination={false}
          size="small"
        />
      </Card>

      {/* 数据统计 */}
      <Card>
        <Title level={5}>数据统计</Title>
        <Descriptions column={2} bordered size="small">
          <Descriptions.Item label="总商品数">
            {activity?.products.length || 0}
          </Descriptions.Item>
          <Descriptions.Item label="总库存">{totalStock}</Descriptions.Item>
          <Descriptions.Item label="已售总数">{totalSold}</Descriptions.Item>
          <Descriptions.Item label="售罄率">
            <span style={{ color: Number(soldRate) > 80 ? '#f50' : '#52c41a' }}>
              {soldRate}%
            </span>
          </Descriptions.Item>
        </Descriptions>
      </Card>
    </PageContainer>
  );
};

export default SeckillDetail;
