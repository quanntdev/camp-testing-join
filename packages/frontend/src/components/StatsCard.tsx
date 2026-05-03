import { Card, Statistic, Progress, Row, Col } from 'antd';
import type { CampaignStats } from '../types';

export default function StatsCard({ stats }: { stats: CampaignStats }) {
  return (
    <Card title="Campaign Stats" style={{ marginBottom: 24 }}>
      <Row gutter={16}>
        <Col span={6}><Statistic title="Total" value={stats.total} /></Col>
        <Col span={6}><Statistic title="Sent" value={stats.sent} /></Col>
        <Col span={6}><Statistic title="Failed" value={stats.failed} /></Col>
        <Col span={6}><Statistic title="Opened" value={stats.opened} /></Col>
      </Row>
      <Row gutter={16} style={{ marginTop: 16 }}>
        <Col span={12}>
          <div style={{ marginBottom: 4 }}>Send Rate</div>
          <Progress percent={Math.round((stats.send_rate ?? 0) * 100)} status="active" />
        </Col>
        <Col span={12}>
          <div style={{ marginBottom: 4 }}>Open Rate</div>
          <Progress percent={Math.round((stats.open_rate ?? 0) * 100)} strokeColor="#52c41a" />
        </Col>
      </Row>
    </Card>
  );
}
