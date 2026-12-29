import { useEffect, useState } from 'react';
import { Card, Col, Layout, Menu, Row, Space, Statistic, Tag, Typography } from 'antd';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  Server,
} from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import { apiClient } from './lib/api-client';

const { Header, Sider, Content } = Layout;
const { Title, Text } = Typography;

interface HealthResponse {
  status: 'ok' | 'degraded';
  service: string;
  database: 'up' | 'down';
  timestamp: string;
}

export function App() {
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthError, setHealthError] = useState(false);

  useEffect(() => {
    apiClient
      .get<HealthResponse>('/health')
      .then((res) => {
        setHealth(res.data);
        setHealthError(false);
      })
      .catch(() => {
        setHealthError(true);
      });
  }, []);

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Sider width={240} theme="dark" style={{ paddingTop: 16 }}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            padding: '0 20px 20px',
            color: '#fff',
          }}
        >
          <Activity size={22} color="#60a5fa" />
          <span style={{ fontWeight: 700, fontSize: 18, letterSpacing: -0.3 }}>
            DevPulse
          </span>
        </div>

        <Menu
          theme="dark"
          mode="inline"
          defaultSelectedKeys={['overview']}
          items={[
            { key: 'overview', icon: <LayoutDashboard size={16} />, label: 'Overview' },
            { key: 'projects', icon: <FolderKanban size={16} />, label: 'Projects' },
            { key: 'monitors', icon: <Server size={16} />, label: 'Uptime Monitors' },
            { key: 'incidents', icon: <AlertTriangle size={16} />, label: 'Incidents' },
            { key: 'api-keys', icon: <KeyRound size={16} />, label: 'API Keys' },
            { key: 'alerts', icon: <Bell size={16} />, label: 'Alert Rules' },
          ]}
        />
      </Sider>

      <Layout>
        <Header
          style={{
            background: '#fff',
            padding: '0 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid #f0f0f0',
          }}
        >
          <Title level={4} style={{ margin: 0 }}>
            Developer Monitoring & Production Observability
          </Title>

          <Space>
            {health ? (
              <Tag
                color={health.status === 'ok' ? 'success' : 'warning'}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 6, margin: 0 }}
              >
                <CheckCircle2 size={14} />
                API: {health.status.toUpperCase()} · DB: {health.database.toUpperCase()}
              </Tag>
            ) : healthError ? (
              <Tag color="default" style={{ margin: 0 }}>
                API chưa khởi chạy (pnpm dev:api)
              </Tag>
            ) : (
              <Tag color="processing" style={{ margin: 0 }}>
                Đang kiểm tra API...
              </Tag>
            )}
          </Space>
        </Header>

        <Content style={{ padding: 24 }}>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic title="Active Monitors" value={0} />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic title="Overall Uptime (24h)" value={100} suffix="%" precision={2} />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic title="Open Incidents" value={0} />
              </Card>
            </Col>
            <Col xs={24} sm={12} lg={6}>
              <Card>
                <Statistic title="Avg Response Time" value={0} suffix="ms" />
              </Card>
            </Col>
          </Row>

          <Card style={{ marginTop: 16 }} title="Default Project Environments">
            <Space wrap>
              {DEFAULT_ENVIRONMENTS.map((env) => (
                <Tag key={env.slug} color="blue">
                  {env.name} ({env.type})
                </Tag>
              ))}
            </Space>
            <div style={{ marginTop: 12 }}>
              <Text type="secondary">
                Workspace foundation đã sẵn sàng. Bước tiếp theo (Tuần 3): xây dựng Authentication,
                Workspace & Member management.
              </Text>
            </div>
          </Card>
        </Content>
      </Layout>
    </Layout>
  );
}
