import { useState } from 'react';
import { Form, Input, Button, Select, Alert, Typography, Breadcrumb } from 'antd';
import { useNavigate } from 'react-router-dom';
import AppLayout from '../components/AppLayout';
import { useCreateCampaign, useRecipients } from '../hooks/useCampaigns';

export default function NewCampaignPage() {
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const createMutation = useCreateCampaign();
  const { data: recipientsData, isLoading: recipientsLoading } = useRecipients();

  const onFinish = async (values: { name: string; subject: string; body: string; recipientIds: string[] }) => {
    setError('');
    try {
      const campaign = await createMutation.mutateAsync(values);
      navigate(`/campaigns/${campaign.id}`, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to create campaign. Please try again.');
    }
  };

  const recipientOptions = (recipientsData?.data ?? []).map((r: { id: string; email: string; name: string }) => ({
    label: `${r.email} (${r.name})`,
    value: r.id,
  }));

  return (
    <AppLayout>
      <Breadcrumb
        items={[{ title: <a onClick={() => navigate('/campaigns')}>Campaigns</a> }, { title: 'New Campaign' }]}
        style={{ marginBottom: 16 }}
      />
      <Typography.Title level={3}>Create New Campaign</Typography.Title>

      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}

      <Form layout="vertical" onFinish={onFinish} style={{ maxWidth: 720 }}>
        <Form.Item label="Campaign Name" name="name" rules={[{ required: true, message: 'Name is required' }]}>
          <Input placeholder="e.g. Summer Sale Announcement" />
        </Form.Item>
        <Form.Item label="Subject" name="subject" rules={[{ required: true, message: 'Subject is required' }]}>
          <Input placeholder="Email subject line" />
        </Form.Item>
        <Form.Item label="Body" name="body" rules={[{ required: true, message: 'Body is required' }]}>
          <Input.TextArea rows={8} placeholder="Write your email content here…" />
        </Form.Item>
        <Form.Item
          label="Recipients"
          name="recipientIds"
          rules={[{ required: true, type: 'array', min: 1, message: 'Select at least one recipient' }]}
        >
          <Select
            mode="multiple"
            allowClear
            placeholder="Search and select recipients…"
            options={recipientOptions}
            loading={recipientsLoading}
            filterOption={(input, option) =>
              String(option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            optionFilterProp="label"
          />
        </Form.Item>
        <Form.Item>
          <Button
            type="primary"
            htmlType="submit"
            size="large"
            loading={createMutation.isPending}
          >
            Create Campaign
          </Button>
          <Button style={{ marginLeft: 12 }} onClick={() => navigate('/campaigns')}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </AppLayout>
  );
}
