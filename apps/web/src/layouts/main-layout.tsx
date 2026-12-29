import { useMemo, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Activity,
  AlertTriangle,
  Bell,
  CheckCircle2,
  ChevronDown,
  FolderKanban,
  KeyRound,
  LayoutDashboard,
  LogOut,
  PanelLeftClose,
  PanelLeftOpen,
  Server,
  Users,
} from 'lucide-react';
import { LanguageSwitcher } from '../components/language-switcher';
import {
  Avatar,
  Badge,
  Button,
  Dropdown,
  Empty,
  EMPTY_IMAGE_SIMPLE,
  Layout,
  LayoutContent,
  LayoutHeader,
  LayoutSider,
  Menu,
  Popover,
  Space,
  Tag,
  Text,
  Tooltip,
  toast,
  type MenuProps,
} from '../components/ui';
import { WorkspaceSwitcher } from '../components/workspace-switcher';
import { ROUTES, TAG_COLORS } from '../configs';
import { useAuth, useHealth, useTranslation } from '../hooks';

const ICON_SIZE = 16;

export function MainLayout() {
  const { user, logout } = useAuth();
  const { t } = useTranslation(['layout', 'common', 'auth']);
  const health = useHealth();
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  const selectedKey = location.pathname.startsWith(ROUTES.WORKSPACE_MEMBERS)
    ? ROUTES.WORKSPACE_MEMBERS
    : location.pathname.startsWith(ROUTES.PROJECTS)
      ? ROUTES.PROJECTS
      : location.pathname.startsWith(ROUTES.API_KEYS)
        ? ROUTES.API_KEYS
        : location.pathname.startsWith(ROUTES.MONITORS)
          ? ROUTES.MONITORS
          : location.pathname.startsWith(ROUTES.INCIDENTS)
            ? ROUTES.INCIDENTS
            : location.pathname.startsWith(ROUTES.ALERT_RULES)
              ? ROUTES.ALERT_RULES
              : ROUTES.DASHBOARD;

  const menuItems = useMemo<MenuProps['items']>(
    () => [
      {
        key: ROUTES.DASHBOARD,
        icon: <LayoutDashboard size={ICON_SIZE} />,
        label: t('menu.overview'),
      },
      {
        key: ROUTES.PROJECTS,
        icon: <FolderKanban size={ICON_SIZE} />,
        label: t('menu.projects'),
      },
      {
        key: ROUTES.API_KEYS,
        icon: <KeyRound size={ICON_SIZE} />,
        label: t('menu.apiKeys'),
      },
      {
        key: ROUTES.WORKSPACE_MEMBERS,
        icon: <Users size={ICON_SIZE} />,
        label: t('menu.workspaceMembers'),
      },
      {
        key: ROUTES.MONITORS,
        icon: <Server size={ICON_SIZE} />,
        label: t('menu.monitors'),
      },
      {
        key: ROUTES.INCIDENTS,
        icon: <AlertTriangle size={ICON_SIZE} />,
        label: t('menu.incidents'),
      },
      {
        key: ROUTES.ALERT_RULES,
        icon: <Bell size={ICON_SIZE} />,
        label: t('menu.alertRules'),
      },
    ],
    [t],
  );

  const handleLogout = async () => {
    await logout();
    toast.success(t('auth:logout.toastSuccess'));
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const userMenuItems: MenuProps['items'] = [
    {
      key: 'profile-summary',
      disabled: true,
      label: (
        <div className="flex flex-col py-0.5">
          <span className="text-sm font-semibold text-base">{user?.fullName}</span>
          <span className="text-xs text-subtle">{user?.email}</span>
        </div>
      ),
    },
    { type: 'divider' },
    {
      key: 'logout',
      danger: true,
      icon: <LogOut size={14} />,
      label: t('auth:logout.button'),
      onClick: () => void handleLogout(),
    },
  ];

  const userInitial = user?.fullName.trim().charAt(0).toUpperCase() ?? '?';

  const notificationContent = (
    <div className="w-72 py-2">
      <div className="mb-2 border-0 border-b border-solid border-border px-1 pb-2 text-sm font-semibold text-base">
        {t('header.notifications')}
      </div>
      <Empty image={EMPTY_IMAGE_SIMPLE} description={t('header.noNotifications')} />
    </div>
  );

  return (
    <Layout className="min-h-screen">
      <LayoutSider
        width={240}
        theme="light"
        breakpoint="lg"
        collapsible
        trigger={null}
        collapsed={collapsed}
        onCollapse={setCollapsed}
        className="border-0 border-r border-solid border-border bg-sider"
      >
        <div className="flex h-full flex-col">
          <div
            className={`flex h-16 shrink-0 items-center gap-2.5 border-0 border-b border-solid border-border ${
              collapsed ? 'justify-center px-0' : 'justify-start px-6'
            }`}
          >
            <Activity size={22} className="shrink-0 text-primary" />
            {!collapsed && (
              <span className="text-lg font-bold tracking-tight text-base">DevPulse</span>
            )}
          </div>

          <div className="flex-1 overflow-y-auto">
            <Menu
              theme="light"
              mode="inline"
              selectedKeys={[selectedKey]}
              items={menuItems}
              className="!border-e-0 pt-2"
              onClick={({ key }) => {
                if (key.startsWith('/')) {
                  navigate(key);
                }
              }}
            />
          </div>

          <div className="shrink-0 border-0 border-t border-solid border-border p-3">
            <Tooltip
              title={collapsed ? t('auth:logout.button') : undefined}
              placement="right"
            >
              <Button
                type="text"
                danger
                block
                icon={<LogOut size={ICON_SIZE} />}
                aria-label={t('auth:logout.button')}
                className={
                  collapsed
                    ? '!flex !items-center !justify-center'
                    : '!flex !items-center !justify-start'
                }
                onClick={() => void handleLogout()}
              >
                {!collapsed && t('auth:logout.button')}
              </Button>
            </Tooltip>
          </div>
        </div>
      </LayoutSider>

      <Layout>
        <LayoutHeader className="flex h-16 items-center justify-between border-0 border-b border-solid border-border !px-4">
          <Space size={12}>
            <Button
              type="text"
              aria-label={t('header.toggleSidebar')}
              title={t('header.toggleSidebar')}
              icon={
                collapsed ? (
                  <PanelLeftOpen size={18} className="text-secondary" />
                ) : (
                  <PanelLeftClose size={18} className="text-secondary" />
                )
              }
              onClick={() => setCollapsed((prev) => !prev)}
            />
            <WorkspaceSwitcher />
          </Space>

          <Space size={14}>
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

            <Popover
              content={notificationContent}
              trigger="click"
              placement="bottomRight"
            >
              <Button
                type="text"
                aria-label={t('header.notifications')}
                title={t('header.notifications')}
                icon={
                  <Badge count={0} dot={false} size="small">
                    <Bell size={18} className="text-secondary" />
                  </Badge>
                }
              />
            </Popover>

            <Dropdown
              menu={{ items: userMenuItems }}
              trigger={['click']}
              placement="bottomRight"
            >
              <button
                type="button"
                className="flex cursor-pointer items-center gap-2 rounded-lg border-0 bg-transparent px-2 py-1 transition-colors hover:bg-layout"
              >
                <Avatar size={30} className="!bg-primary">
                  {userInitial}
                </Avatar>
                <Text strong>{user?.fullName}</Text>
                <ChevronDown size={14} className="text-subtle" />
              </button>
            </Dropdown>
          </Space>
        </LayoutHeader>

        <LayoutContent className="p-6">
          <Outlet />
        </LayoutContent>
      </Layout>
    </Layout>
  );
}
