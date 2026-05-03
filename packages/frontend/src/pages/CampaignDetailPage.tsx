import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Typography, Breadcrumb, Descriptions, Button, Space, Alert, Spin,
  Skeleton, Modal, Popconfirm, Table, Tag, DatePicker, message,
} from 'antd';
import { SendOutlined, CalendarOutlined, DeleteOutlined, EditOutlined } from '@ant-design/icons';
import dayjs from 'dayjs';
import AppLayout from '../components/AppLayout';
import StatusBadge from '../components/StatusBadge';
import StatsCard from '../components/StatsCard';
import {
  useCampaign,
  useCampaignStats,
  useCampaignRecipients,
  useDeleteCampaign,
  useScheduleCampaign,
  useSendCampaign,
} from '../hooks/useCampaigns';
import type { CampaignRecipient, RecipientStatus } from '../types';

const recipientStatusColor: Record<RecipientStatus, string> = {
  pending: 'default',
  sent: 'green',
  failed: 'red',
};

export default function CampaignDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [scheduleVisible, setScheduleVisible] = useState(false);
  const [scheduleDate, setScheduleDate] = useState<dayjs.Dayjs | null>(null);
  const [sendConfirmVisible, setSendConfirmVisible] = useState(false);

  const { data: campaign, isLoading, isError, error } = useCampaign(id!);
  const { data: stats } = useCampaignStats(id!, !!campaign);
  const { data: recipientsData } = useCampaignRecipients(id!);
  const deleteMutation = useDeleteCampaign();
  const scheduleMutation = useScheduleCampaign(id!);
  const sendMutation = useSendCampaign(id!);

  if (isLoading) {
    return (
      <AppLayout>
        <Skeleton active paragraph={{ rows: 8 }} />
      </AppLayout>
    );
  }

  if (isError || !campaign) {
    return (
      <AppLayout>
        <Alert
          type="error"
          message="Failed to load campaign"
          description={(error as any)?.response?.data?.message ?? 'An unexpected error occurred.'}
          showIcon
        />
      </AppLayout>
    );
  }

  const handleSchedule = async () => {
    if (!scheduleDate) return;
    try {
      await scheduleMutation.mutateAsync(scheduleDate.toISOString());
      setScheduleVisible(false);
      setScheduleDate(null);
      message.success('Campaign scheduled');
    } catch (err: any) {
      message.error(err.response?.data?.message ?? 'Failed to schedule campaign');
    }
  };

  const handleSend = async () => {
    try {
      await sendMutation.mutateAsync();
      setSendConfirmVisible(false);
      message.success('Campaign send initiated');
    } catch (err: any) {
      message.error(err.response?.data?.message ?? 'Failed to send campaign');
    }
  };

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(id!);
      message.success('Campaign deleted');
      navigate('/campaigns', { replace: true });
    } catch (err: any) {
      message.error(err.response?.data?.message ?? 'Failed to delete campaign');
    }
  };

  const recipientColumns = [
    { title: 'Email', dataIndex: 'email', key: 'email' },
    { title: 'Name', dataIndex: 'name', key: 'name' },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      render: (s: RecipientStatus) => <Tag color={recipientStatusColor[s]}>{s.toUpperCase()}</Tag>,
    },
    {
      title: 'Sent At',
      dataIndex: 'sent_at',
      key: 'sent_at',
      render: (d: string | null) => d ? dayjs(d).format('YYYY-MM-DD HH:mm') : '—',
    },
  ];

  return (
    <AppLayout>
      <Breadcrumb
        items={[{ title: <a onClick={() => navigate('/campaigns')}>Campaigns</a> }, { title: campaign.name }]}
        style={{ marginBottom: 16 }}
      />

      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
        <div>
          <Typography.Title level={3} style={{ margin: 0 }}>{campaign.name}</Typography.Title>
          <StatusBadge status={campaign.status} />
        </div>
        <Space>
          {campaign.status === 'draft' && (
            <>
              <Button icon={<EditOutlined />} onClick={() => navigate(`/campaigns/${id}/edit`)}>
                Edit
              </Button>
              <Button icon={<CalendarOutlined />} onClick={() => setScheduleVisible(true)}>
                Schedule
              </Button>
              <Popconfirm
                title="Delete campaign?"
                description="This cannot be undone."
                okText="Delete"
                okType="danger"
                onConfirm={handleDelete}
              >
                <Button icon={<DeleteOutlined />} danger loading={deleteMutation.isPending}>
                  Delete
                </Button>
              </Popconfirm>
            </>
          )}
          {campaign.status === 'scheduled' && (
            <Button
              type="primary"
              icon={<SendOutlined />}
              onClick={() => setSendConfirmVisible(true)}
            >
              Send Now
            </Button>
          )}
        </Space>
      </div>

      {campaign.status === 'sending' && (
        <Alert
          type="info"
          message={<Space><Spin size="small" /> Sending in progress — auto-refreshing…</Space>}
          style={{ marginBottom: 16 }}
        />
      )}

      <Descriptions bordered column={2} style={{ marginBottom: 24 }}>
        <Descriptions.Item label="Subject" span={2}>{campaign.subject}</Descriptions.Item>
        <Descriptions.Item label="Scheduled At">
          {campaign.scheduled_at ? dayjs(campaign.scheduled_at).format('YYYY-MM-DD HH:mm') : '—'}
        </Descriptions.Item>
        <Descriptions.Item label="Created At">
          {dayjs(campaign.created_at).format('YYYY-MM-DD HH:mm')}
        </Descriptions.Item>
        <Descriptions.Item label="Body" span={2}>
          <pre style={{ whiteSpace: 'pre-wrap', margin: 0, fontFamily: 'inherit' }}>{campaign.body}</pre>
        </Descriptions.Item>
      </Descriptions>

      {stats && <StatsCard stats={stats} />}

      <Typography.Title level={4}>Recipients</Typography.Title>
      <Table
        rowKey="id"
        dataSource={(recipientsData?.data ?? recipientsData) as CampaignRecipient[]}
        columns={recipientColumns}
        pagination={{ pageSize: 20, showSizeChanger: false }}
        locale={{ emptyText: 'No recipients' }}
      />

      {/* Schedule Modal */}
      <Modal
        title="Schedule Campaign"
        open={scheduleVisible}
        onOk={handleSchedule}
        onCancel={() => { setScheduleVisible(false); setScheduleDate(null); }}
        okText="Schedule"
        okButtonProps={{ loading: scheduleMutation.isPending, disabled: !scheduleDate }}
      >
        <p>Select a future date and time to send this campaign:</p>
        <DatePicker
          showTime
          style={{ width: '100%' }}
          value={scheduleDate}
          onChange={setScheduleDate}
          disabledDate={(d) => d.isBefore(dayjs(), 'minute')}
        />
      </Modal>

      {/* Send Confirmation Modal */}
      <Modal
        title="Send Campaign"
        open={sendConfirmVisible}
        onOk={handleSend}
        onCancel={() => setSendConfirmVisible(false)}
        okText="Send Now"
        okType="danger"
        okButtonProps={{ loading: sendMutation.isPending }}
      >
        <Alert
          type="warning"
          message="This cannot be undone."
          description="The campaign will be sent immediately to all recipients."
          showIcon
        />
      </Modal>
    </AppLayout>
  );
}
