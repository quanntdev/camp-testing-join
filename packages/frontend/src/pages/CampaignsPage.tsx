import { useState } from 'react';
import { Table, Button, Select, Space, Typography, Alert, Modal, message, Tag } from 'antd';
import { PlusOutlined, DeleteOutlined, EyeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import { useCampaigns, useDeleteCampaign } from '../hooks/useCampaigns';
import type { Campaign, CampaignStatus } from '../types';

const PAGE_SIZE = 20;

export default function CampaignsPage() {
  const navigate = useNavigate();
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState<string | undefined>(undefined);
  const { data, isLoading, isError, error } = useCampaigns(page, PAGE_SIZE, statusFilter);
  const deleteMutation = useDeleteCampaign();

  const handleDelete = (id: string) => {
    Modal.confirm({
      title: 'Delete Campaign',
      content: 'Are you sure you want to delete this campaign? This action cannot be undone.',
      okText: 'Delete',
      okType: 'danger',
      onOk: async () => {
        try {
          await deleteMutation.mutateAsync(id);
          message.success('Campaign deleted');
        } catch {
          message.error('Failed to delete campaign');
        }
      },
    });
  };

  const columns = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (name: string, record: Campaign) => (
        <Button type="link" onClick={() => navigate(`/campaigns/${record.id}`)} style={{ padding: 0 }}>
          {name}
        </Button>
      ),
    },
    { title: 'Subject', dataIndex: 'subject', key: 'subject', ellipsis: true },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (status: CampaignStatus) => <StatusBadge status={status} />,
    },
    {
      title: 'Recipients',
      dataIndex: 'recipientCount',
      key: 'recipientCount',
      render: (count: number) => count ?? '—',
    },
    {
      title: 'Created At',
      dataIndex: 'created_at',
      key: 'created_at',
      render: (d: string) => dayjs(d).format('YYYY-MM-DD HH:mm'),
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_: unknown, record: Campaign) => (
        <Space>
          <Button icon={<EyeOutlined />} size="small" onClick={() => navigate(`/campaigns/${record.id}`)}>
            View
          </Button>
          {record.status === 'draft' && (
            <Button
              icon={<DeleteOutlined />}
              size="small"
              danger
              onClick={() => handleDelete(record.id)}
              loading={deleteMutation.isPending}
            >
              Delete
            </Button>
          )}
        </Space>
      ),
    },
  ];

  return (
    <AppLayout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <Typography.Title level={3} style={{ margin: 0 }}>My Campaigns</Typography.Title>
        <Button type="primary" icon={<PlusOutlined />} onClick={() => navigate('/campaigns/new')}>
          New Campaign
        </Button>
      </div>

      <div style={{ marginBottom: 16 }}>
        <Select
          placeholder="Filter by status"
          allowClear
          style={{ width: 200 }}
          value={statusFilter}
          onChange={(v) => { setStatusFilter(v); setPage(1); }}
          options={[
            { label: <Tag color="default">DRAFT</Tag>, value: 'draft' },
            { label: <Tag color="blue">SCHEDULED</Tag>, value: 'scheduled' },
            { label: <Tag color="orange">SENDING</Tag>, value: 'sending' },
            { label: <Tag color="green">SENT</Tag>, value: 'sent' },
          ]}
        />
      </div>

      {isError && (
        <Alert
          type="error"
          message={(error as any)?.response?.data?.message ?? 'Failed to load campaigns'}
          style={{ marginBottom: 16 }}
          showIcon
        />
      )}

      <Table
        rowKey="id"
        dataSource={data?.data ?? []}
        columns={columns}
        loading={isLoading}
        locale={{ emptyText: 'No campaigns yet. Create your first campaign.' }}
        pagination={{
          current: page,
          pageSize: PAGE_SIZE,
          total: data?.total ?? 0,
          onChange: setPage,
          showSizeChanger: false,
        }}
        onRow={(record) => ({ onClick: () => navigate(`/campaigns/${record.id}`), style: { cursor: 'pointer' } })}
      />
    </AppLayout>
  );
}
