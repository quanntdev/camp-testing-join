import { Tag } from 'antd';
import type { CampaignStatus } from '../types';

const colorMap: Record<CampaignStatus, string> = {
  draft: 'default',
  scheduled: 'blue',
  sending: 'orange',
  sent: 'green',
};

export default function StatusBadge({ status }: { status: CampaignStatus }) {
  return <Tag color={colorMap[status]}>{status.toUpperCase()}</Tag>;
}
