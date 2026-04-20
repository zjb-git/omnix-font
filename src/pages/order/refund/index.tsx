import type { ActionType, ProColumns } from '@ant-design/pro-components';
import { PageContainer, ProTable } from '@ant-design/pro-components';
import { useMutation } from '@tanstack/react-query';
import { Image, Input, Modal, message, Tag } from 'antd';
import React, { useRef, useState } from 'react';
import type { RefundListItem, RefundListParams } from './data.d';
import { queryRefundList, updateRefundStatus } from './service';

const statusMap: Record<string, { color: string; text: string }> = {
  pending: { color: 'warning', text: '待审核' },
  approved: { color: 'processing', text: '已同意' },
  rejected: { color: 'error', text: '已拒绝' },
  completed: { color: 'success', text: '已完成' },
};

const typeMap: Record<string, string> = {
  refund_only: '仅退款',
  refund_return: '退货退款',
};

const RefundList: React.FC = () => {
  const actionRef = useRef<ActionType>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rejectModal, setRejectModal] = useState<{
    visible: boolean;
    record?: RefundListItem;
    remark: string;
  }>({
    visible: false,
    remark: '',
  });

  const { mutate: updateStatus } = useMutation({
    mutationFn: updateRefundStatus,
    onSuccess: () => {
      messageApi.success('操作成功');
      actionRef.current?.reload();
    },
    onError: () => {
      messageApi.error('操作失败');
    },
  });

  const handleApprove = (record: RefundListItem) => {
    Modal.confirm({
      title: '同意退款',
      content: `确认同意退款单 ${record.refundNo}，退款金额 ¥${record.refundAmount.toFixed(2)}？`,
      onOk: () =>
        updateStatus({ refundNo: record.refundNo, status: 'approved' }),
    });
  };

  const handleComplete = (record: RefundListItem) => {
    Modal.confirm({
      title: '完成退款',
      content: `确认已完成退款单 ${record.refundNo} 的退款操作？`,
      onOk: () =>
        updateStatus({ refundNo: record.refundNo, status: 'completed' }),
    });
  };

  const handleReject = (record: RefundListItem) => {
    setRejectModal({ visible: true, record, remark: '' });
  };

  const columns: ProColumns<RefundListItem>[] = [
    {
      title: '退款单号',
      dataIndex: 'refundNo',
      width: 200,
    },
    {
      title: '订单号',
      dataIndex: 'orderNo',
      width: 200,
    },
    {
      title: '商品',
      dataIndex: 'productName',
      width: 250,
      search: false,
      render: (_, record) => (
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <Image
            src={record.productImage}
            width={40}
            height={40}
            style={{ borderRadius: 4 }}
          />
          <span>{record.productName}</span>
        </div>
      ),
    },
    {
      title: '退款类型',
      dataIndex: 'refundType',
      width: 100,
      search: false,
      render: (_, record) => typeMap[record.refundType],
    },
    {
      title: '退款金额',
      dataIndex: 'refundAmount',
      width: 120,
      search: false,
      render: (_, record) => (
        <span style={{ color: '#f50' }}>¥{record.refundAmount.toFixed(2)}</span>
      ),
    },
    {
      title: '退款原因',
      dataIndex: 'reason',
      width: 120,
      search: false,
    },
    {
      title: '状态',
      dataIndex: 'status',
      width: 100,
      valueEnum: Object.fromEntries(
        Object.entries(statusMap).map(([key, val]) => [
          key,
          { text: val.text },
        ]),
      ),
      render: (_, record) => {
        const s = statusMap[record.status];
        return <Tag color={s?.color}>{s?.text}</Tag>;
      },
    },
    {
      title: '申请时间',
      dataIndex: 'applyTime',
      valueType: 'dateTime',
      width: 180,
      search: false,
    },
    {
      title: '操作',
      valueType: 'option',
      width: 160,
      fixed: 'right',
      render: (_, record) =>
        [
          record.status === 'pending' && (
            <a key="approve" onClick={() => handleApprove(record)}>
              同意
            </a>
          ),
          record.status === 'pending' && (
            <a
              key="reject"
              style={{ color: 'red' }}
              onClick={() => handleReject(record)}
            >
              拒绝
            </a>
          ),
          record.status === 'approved' && (
            <a key="complete" onClick={() => handleComplete(record)}>
              确认退款
            </a>
          ),
        ].filter(Boolean),
    },
  ];

  return (
    <PageContainer>
      {contextHolder}
      <ProTable<RefundListItem, RefundListParams>
        headerTitle="退款列表"
        actionRef={actionRef}
        rowKey="id"
        scroll={{ x: 1400 }}
        search={{ labelWidth: 100 }}
        request={async (params) => {
          const res = await queryRefundList(params);
          return { data: res.data, total: res.total, success: res.success };
        }}
        columns={columns}
      />

      <Modal
        title="拒绝退款"
        open={rejectModal.visible}
        onOk={() => {
          updateStatus({
            refundNo: rejectModal.record?.refundNo || '',
            status: 'rejected',
            remark: rejectModal.remark,
          });
          setRejectModal({ visible: false, remark: '' });
        }}
        onCancel={() => setRejectModal({ visible: false, remark: '' })}
      >
        <div style={{ marginBottom: 16 }}>
          确认拒绝退款单 {rejectModal.record?.refundNo}？
        </div>
        <Input.TextArea
          rows={3}
          placeholder="请输入拒绝原因"
          value={rejectModal.remark}
          onChange={(e) =>
            setRejectModal({ ...rejectModal, remark: e.target.value })
          }
        />
      </Modal>
    </PageContainer>
  );
};

export default RefundList;
