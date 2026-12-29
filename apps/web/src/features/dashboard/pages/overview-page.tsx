import { Link } from 'react-router-dom';
import { Button, Card, Col, Row, Space, Statistic, Tag, Typography } from 'antd';
import { Users } from 'lucide-react';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import { useAuth } from '../../auth/hooks/auth-context';

const { Text } = Typography;

export function OverviewPage() {
  const { currentWorkspace, user } = useAuth();

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <Card>
        <div
          style={{
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <div>
            <Text type="secondary">Xin chào, {user?.fullName}</Text>
            <div style={{ fontSize: 18, fontWeight: 600, marginTop: 2 }}>
              Workspace hiện tại: {currentWorkspace?.name ?? '—'}{' '}
              {currentWorkspace && (
                <Tag color="blue" style={{ marginLeft: 6 }}>
                  {currentWorkspace.role}
                </Tag>
              )}
            </div>
          </div>

          <Link to="/workspaces/members">
            <Button icon={<Users size={16} />}>Quản lý thành viên</Button>
          </Link>
        </div>
      </Card>

      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic title="Active Monitors" value={0} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="Overall Uptime (24h)"
              value={100}
              suffix="%"
              precision={2}
            />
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

      <Card title="Môi trường mặc định cho mỗi Project (Tuần 4)">
        <Space wrap>
          {DEFAULT_ENVIRONMENTS.map((env) => (
            <Tag key={env.slug} color="geekblue">
              {env.name} ({env.type})
            </Tag>
          ))}
        </Space>
        <div style={{ marginTop: 12 }}>
          <Text type="secondary">
            Tuần 3 (Auth, Workspace & Member RBAC) đã hoàn tất. Bước tiếp theo (Tuần 4):
            xây dựng Project, Environment & API Key Management.
          </Text>
        </div>
      </Card>
    </Space>
  );
}
