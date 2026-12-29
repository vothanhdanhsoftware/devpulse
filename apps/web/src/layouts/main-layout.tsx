import { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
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
import { LanguageSwitcher } from '../components/language-switcher';
import {
  Avatar,
  Button,
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutSider,
  Menu,
  Space,
  Tag,
  Text,
  type MenuProps,
} from '../components/ui';
import { WorkspaceSwitcher } from '../components/workspace-switcher';
import { ROUTES, TAG_COLORS } from '../configs';
import { useAuth, useHealth, useLocale } from '../hooks';

const ICON_SIZE = 16;

export function MainLayout() {
  const { user, logout } = useAuth();
  const { t } = useLocale();
  const health = useHealth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey = location.pathname.startsWith(ROUTES.WORKSPACE_MEMBERS)
    ? ROUTES.WORKSPACE_MEMBERS
    : ROUTES.DASHBOARD;

  const menuItems = useMemo<MenuProps['items']>(
    () => [
      {
        key: ROUTES.DASHBOARD,
        icon: <LayoutDashboard size={ICON_SIZE} />,
        label: t('layout.menu.overview'),
      },
      {
        key: ROUTES.WORKSPACE_MEMBERS,
        icon: <Users size={ICON_SIZE} />,
        label: t('layout.menu.workspaceMembers'),
      },
      {
        key: 'projects',
        icon: <FolderKanban size={ICON_SIZE} />,
        label: t('layout.menu.projects'),
        title: t('common.comingSoon'),
        disabled: true,
      },
      {
        key: 'api-keys',
        icon: <KeyRound size={ICON_SIZE} />,
        label: t('layout.menu.apiKeys'),
        title: t('common.comingSoon'),
        disabled: true,
      },
      {
        key: 'monitors',
        icon: <Server size={ICON_SIZE} />,
        label: t('layout.menu.monitors'),
        title: t('common.comingSoon'),
        disabled: true,
      },
      {
        key: 'incidents',
        icon: <AlertTriangle size={ICON_SIZE} />,
        label: t('layout.menu.incidents'),
        title: t('common.comingSoon'),
        disabled: true,
      },
      {
        key: 'alert-rules',
        icon: <Bell size={ICON_SIZE} />,
        label: t('layout.menu.alertRules'),
        title: t('common.comingSoon'),
        disabled: true,
      },
    ],
    [t],
  );

  const handleLogout = async () => {
    await logout();
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const userInitial = user?.fullName.trim().charAt(0).toUpperCase() ?? '?';

  return (
    <Layout className="min-h-screen">
      <LayoutSider
        width={240}
        theme="dark"
        breakpoint="lg"
        collapsible
        collapsed={collapsed}
        onCollapse={setCollapsed}
      >
        <div
          className={`flex items-center gap-2.5 text-inverse ${
            collapsed ? 'justify-center px-0 py-5' : 'justify-start px-6 py-5'
          }`}
        >
          <Activity size={22} className="text-brand-accent" />
          {!collapsed && (
            <span className="text-lg font-bold tracking-tight">DevPulse</span>
          )}
        </div>

        <Menu
          theme="dark"
          mode="inline"
          selectedKeys={[selectedKey]}
          items={menuItems}
          onClick={({ key }) => {
            if (key.startsWith('/')) {
              navigate(key);
            }
          }}
        />
      </LayoutSider>

      <Layout>
        <LayoutHeader className="flex items-center justify-between border-0 border-b border-solid border-border">
          <WorkspaceSwitcher />

          <Space size={16}>
            <LanguageSwitcher />

            {health && (
              <Tag
                color={
                  health.status === 'ok'
                    ? TAG_COLORS.health.ok
                    : TAG_COLORS.health.degraded
                }
                className="!m-0 inline-flex items-center gap-1.5"
              >
                <CheckCircle2 size={14} />
                API · DB {health.database.toUpperCase()}
              </Tag>
            )}

            <Space size={8}>
              <Avatar size={30} className="!bg-primary">
                {userInitial}
              </Avatar>
              <Text strong>{user?.fullName}</Text>
            </Space>

            <Button
              size="small"
              icon={<LogOut size={14} />}
              onClick={() => void handleLogout()}
            >
              {t('common.logout')}
            </Button>
          </Space>
        </LayoutHeader>

        <LayoutContent className="p-6">
          <Outlet />
        </LayoutContent>
      </Layout>
    </Layout>
  );
}
