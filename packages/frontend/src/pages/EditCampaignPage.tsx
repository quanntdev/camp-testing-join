import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Form, Input, Button, Alert, Typography, Breadcrumb, Skeleton } from 'antd';
import AppLayout from '../components/AppLayout';
import { useCampaign, useUpdateCampaign } from '../hooks/useCampaigns';

export default function EditCampaignPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [error, setError] = useState('');

  const { data: campaign, isLoading } = useCampaign(id!);
  const updateMutation = useUpdateCampaign(id!);

  useEffect(() => {
    if (campaign) {
      form.setFieldsValue({ name: campaign.name, subject: campaign.subject, body: campaign.body });
    }
  }, [campaign, form]);

  if (isLoading) {
    return <AppLayout><Skeleton active paragraph={{ rows: 6 }} /></AppLayout>;
  }

  if (!campaign || campaign.status !== 'draft') {
    return (
      <AppLayout>
        <Alert type="error" message="Only draft campaigns can be edited." showIcon />
      </AppLayout>
    );
  }

  const onFinish = async (values: { name: string; subject: string; body: string }) => {
    setError('');
    try {
      await updateMutation.mutateAsync(values);
      navigate(`/campaigns/${id}`, { replace: true });
    } catch (err: any) {
      setError(err.response?.data?.message ?? 'Failed to update campaign.');
    }
  };

  return (
    <AppLayout>
      <Breadcrumb
        items={[
          { title: <a onClick={() => navigate('/campaigns')}>Campaigns</a> },
          { title: <a onClick={() => navigate(`/campaigns/${id}`)}>{campaign.name}</a> },
          { title: 'Edit' },
        ]}
        style={{ marginBottom: 16 }}
      />
      <Typography.Title level={3}>Edit Campaign</Typography.Title>

      {error && <Alert type="error" message={error} style={{ marginBottom: 16 }} showIcon />}

      <Form form={form} layout="vertical" onFinish={onFinish} style={{ maxWidth: 720 }}>
        <Form.Item label="Campaign Name" name="name" rules={[{ required: true, message: 'Name is required' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Subject" name="subject" rules={[{ required: true, message: 'Subject is required' }]}>
          <Input />
        </Form.Item>
        <Form.Item label="Body" name="body" rules={[{ required: true, message: 'Body is required' }]}>
          <Input.TextArea rows={8} />
        </Form.Item>
        <Form.Item>
          <Button type="primary" htmlType="submit" loading={updateMutation.isPending}>
            Save Changes
          </Button>
          <Button style={{ marginLeft: 12 }} onClick={() => navigate(`/campaigns/${id}`)}>
            Cancel
          </Button>
        </Form.Item>
      </Form>
    </AppLayout>
  );
}
