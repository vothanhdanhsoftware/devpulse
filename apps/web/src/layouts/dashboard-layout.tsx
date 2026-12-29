import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button, Layout, Menu, Space, Tag, Typography } from 'antd';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Server,
  Users,
} from 'lucide-react';
import type { HealthCheckResponse } from '@devpulse/shared-types';
import { LanguageSwitcher } from '../components/language-switcher';
import { useAuth } from '../features/auth/hooks/auth-context';
import { WorkspaceSwitcher } from '../features/workspace/components/workspace-switcher';
import { apiClient } from '../lib/api-client';

const { Header, Sider, Content } = Layout;
const { Text } = Typography;

export function DashboardLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [health, setHealth] = useState<HealthCheckResponse | null>(null);

  useEffect(() => {
    apiClient
      .get<HealthCheckResponse>('/health')
      .then((res) => setHealth(res.data))
      .catch(() => setHealth(null));
  }, []);

  const selectedKey = location.pathname.startsWith('/workspaces/members')
    ? '/workspaces/members'
    : '/dashboard';

  const handleLogout = async () => {
    await logout();
    navigate('/login', { replace: true });
  };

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
          selectedKeys={[selectedKey]}
          onClick={({ key }) => {
            if (key.startsWith('/')) {
              navigate(key);
            }
          }}
          items={[
            {
              key: '/dashboard',
              icon: <LayoutDashboard size={16} />,
              label: 'Overview',
            },
            {
              key: '/workspaces/members',
              icon: <Users size={16} />,
              label: 'Workspace & Members',
            },
            {
              key: 'projects-soon',
              icon: <FolderKanban size={16} />,
              label: 'Projects (Tuần 4)',
              disabled: true,
            },
            {
              key: 'api-keys-soon',
              icon: <KeyRound size={16} />,
              label: 'API Keys (Tuần 4)',
              disabled: true,
            },
            {
              key: 'monitors-soon',
              icon: <Server size={16} />,
              label: 'Uptime Monitors',
              disabled: true,
            },
            {
              key: 'incidents-soon',
              icon: <AlertTriangle size={16} />,
              label: 'Incidents',
              disabled: true,
            },
            {
              key: 'alerts-soon',
              icon: <Bell size={16} />,
              label: 'Alert Rules',
              disabled: true,
            },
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
            height: 64,
          }}
        >
          <WorkspaceSwitcher />

          <Space size={16}>
            <LanguageSwitcher />

            {health && (
              <Tag
                color={health.status === 'ok' ? 'success' : 'warning'}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: 6,
                  margin: 0,
                }}
              >
                <CheckCircle2 size={14} />
                API · DB {health.database.toUpperCase()}
              </Tag>
            )}

            <Text strong>{user?.fullName}</Text>

            <Button
              size="small"
              icon={<LogOut size={14} />}
              onClick={() => void handleLogout()}
            >
              Đăng xuất
            </Button>
          </Space>
        </Header>

        <Content style={{ padding: 24 }}>
          <Outlet />
        </Content>
      </Layout>
    </Layout>
  );
}
