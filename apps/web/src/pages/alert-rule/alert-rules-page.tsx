import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Plus, Radio } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type {
  AlertRuleItem,
  NotificationChannelItem,
  WorkspaceRole,
} from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { PaginationComponent } from '../../components/pagination';
import {
  Button,
  Card,
  Segmented,
  Space,
  Tag,
  Text,
  Title,
  Tooltip,
  toast,
} from '../../components/ui';
import {
  useAlertRulesQuery,
  useAuth,
  useDebounce,
  useDeleteAlertRuleMutation,
  useDeleteNotificationChannelMutation,
  useNotificationChannelsQuery,
  useProjectsQuery,
  useTestNotificationChannelMutation,
  useToggleAlertRuleMutation,
  useTranslation,
} from '../../hooks';
import {
  AlertRuleFilter,
  AlertRuleModal,
  AlertRuleTable,
  AlertSummaryCards,
  NotificationChannelModal,
  NotificationChannelTable,
  type AlertTabKey,
} from './components';

const DEFAULT_PAGE_SIZE = 10;

export function AlertRulesPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('alert');

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canEditRules = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.MEMBER;
  const canManageAdmin = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const projectsQuery = useProjectsQuery(workspaceId);
  const channelsQuery = useNotificationChannelsQuery(workspaceId);
  const rulesQuery = useAlertRulesQuery(workspaceId);

  const testChannelMutation = useTestNotificationChannelMutation();
  const deleteChannelMutation = useDeleteNotificationChannelMutation(workspaceId);
  const toggleRuleMutation = useToggleAlertRuleMutation(workspaceId);
  const deleteRuleMutation = useDeleteAlertRuleMutation(workspaceId);

  const [activeTab, setActiveTab] = useState<AlertTabKey>('rules');
  const [search, setSearch] = useState('');
  const [filterProjectId, setFilterProjectId] = useState<string | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [createChannelOpen, setCreateChannelOpen] = useState(false);
  const [createRuleOpen, setCreateRuleOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<AlertRuleItem | null>(null);
  const [togglingRuleId, setTogglingRuleId] = useState<string | null>(null);
  const [testingChannelId, setTestingChannelId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 250);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const channels = useMemo(() => channelsQuery.data ?? [], [channelsQuery.data]);
  const rules = useMemo(() => rulesQuery.data ?? [], [rulesQuery.data]);

  const hasActiveFilter = Boolean(filterProjectId) || search.trim().length > 0;

  const filteredRules = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return rules.filter((item) => {
      if (filterProjectId && item.projectId !== filterProjectId) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.channelName.toLowerCase().includes(keyword) ||
        (item.projectName?.toLowerCase().includes(keyword) ?? false)
      );
    });
  }, [rules, filterProjectId, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [activeTab, debouncedSearch, filterProjectId, workspaceId]);

  const pagedRules = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRules.slice(start, start + pageSize);
  }, [filteredRules, currentPage, pageSize]);

  const pagedChannels = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return channels.slice(start, start + pageSize);
  }, [channels, currentPage, pageSize]);

  const handlePageChange = (page: number, nextPageSize: number) => {
    if (nextPageSize !== pageSize) {
      setPageSize(nextPageSize);
      setCurrentPage(1);
      return;
    }
    setCurrentPage(page);
  };

  const handleResetFilters = () => {
    setSearch('');
    setFilterProjectId(undefined);
    setCurrentPage(1);
  };

  const handleTestChannel = async (channel: NotificationChannelItem) => {
    setTestingChannelId(channel.id);
    try {
      await testChannelMutation.mutateAsync(channel.id);
      toast.success(t('toast.channelTestSent'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.channelTestFailed')));
    } finally {
      setTestingChannelId(null);
    }
  };

  const handleDeleteChannel = async (
    channel: NotificationChannelItem,
  ): Promise<boolean> => {
    try {
      await deleteChannelMutation.mutateAsync(channel.id);
      toast.success(t('toast.channelDeleted'));
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.channelDeleteFailed')));
      return false;
    }
  };

  const handleToggleRule = async (rule: AlertRuleItem) => {
    setTogglingRuleId(rule.id);
    try {
      const nextActive = !rule.isActive;
      await toggleRuleMutation.mutateAsync({
        ruleId: rule.id,
        payload: { isActive: nextActive },
      });
      toast.success(nextActive ? t('toast.ruleResumed') : t('toast.rulePaused'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.ruleToggleFailed')));
    } finally {
      setTogglingRuleId(null);
    }
  };

  const handleDeleteRule = async (rule: AlertRuleItem): Promise<boolean> => {
    try {
      await deleteRuleMutation.mutateAsync(rule.id);
      toast.success(t('toast.ruleDeleted'));
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.ruleDeleteFailed')));
      return false;
    }
  };

  const canCreateRule = canEditRules && channels.length > 0;

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{rules.length}</Tag>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>

        <Space wrap>
          {canManageAdmin && (
            <Button icon={<Radio size={15} />} onClick={() => setCreateChannelOpen(true)}>
              {t('createChannelButton')}
            </Button>
          )}
          {canEditRules && (
            <Tooltip title={channels.length === 0 ? t('noChannelHint') : undefined}>
              <Button
                type="primary"
                icon={<Plus size={16} />}
                disabled={channels.length === 0}
                onClick={() => setCreateRuleOpen(true)}
              >
                {t('createRuleButton')}
              </Button>
            </Tooltip>
          )}
        </Space>
      </div>

      <AlertSummaryCards rules={rules} channels={channels} />

      <Card className="!rounded-xl border border-solid border-border">
        <div className="mb-4">
          <Segmented<AlertTabKey>
            value={activeTab}
            onChange={(val) => setActiveTab(val)}
            options={[
              {
                value: 'rules',
                label: t('tabs.rules', { count: rules.length }),
              },
              {
                value: 'channels',
                label: t('tabs.channels', { count: channels.length }),
              },
            ]}
          />
        </div>

        {activeTab === 'rules' ? (
          <>
            <AlertRuleFilter
              search={search}
              onSearchChange={setSearch}
              projects={projects}
              selectedProjectId={filterProjectId}
              onProjectChange={setFilterProjectId}
              onReset={handleResetFilters}
              hasActiveFilter={hasActiveFilter}
            />

            <AlertRuleTable
              rules={pagedRules}
              loading={rulesQuery.isLoading}
              deleting={deleteRuleMutation.isPending}
              togglingId={togglingRuleId}
              canEdit={canEditRules}
              canDelete={canManageAdmin}
              canCreate={canCreateRule}
              hasActiveFilter={hasActiveFilter}
              onCreateRule={() => setCreateRuleOpen(true)}
              onResetFilter={handleResetFilters}
              onToggle={(rule) => void handleToggleRule(rule)}
              onEdit={setEditingRule}
              onDelete={handleDeleteRule}
            />

            <PaginationComponent
              currentPage={currentPage}
              pageSize={pageSize}
              total={filteredRules.length}
              summary={t('filters.resultRules', {
                count: filteredRules.length,
                total: rules.length,
              })}
              onChange={handlePageChange}
            />
          </>
        ) : (
          <>
            <NotificationChannelTable
              channels={pagedChannels}
              loading={channelsQuery.isLoading}
              deleting={deleteChannelMutation.isPending}
              testingId={testingChannelId}
              canManage={canManageAdmin}
              onCreateChannel={() => setCreateChannelOpen(true)}
              onTest={(channel) => void handleTestChannel(channel)}
              onDelete={handleDeleteChannel}
            />

            <PaginationComponent
              currentPage={currentPage}
              pageSize={pageSize}
              total={channels.length}
              summary={t('filters.resultChannels', {
                count: channels.length,
                total: channels.length,
              })}
              onChange={handlePageChange}
            />
          </>
        )}
      </Card>

      <NotificationChannelModal
        open={createChannelOpen}
        workspaceId={workspaceId}
        onClose={() => setCreateChannelOpen(false)}
      />

      <AlertRuleModal
        open={createRuleOpen}
        mode="create"
        workspaceId={workspaceId}
        projects={projects}
        channels={channels}
        onClose={() => setCreateRuleOpen(false)}
      />

      <AlertRuleModal
        open={Boolean(editingRule)}
        mode="edit"
        initialRule={editingRule}
        workspaceId={workspaceId}
        projects={projects}
        channels={channels}
        onClose={() => setEditingRule(null)}
      />
    </Space>
  );
}
