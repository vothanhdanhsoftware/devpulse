import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Plus } from 'lucide-react';
import { MONITOR_STATUS_VALUES, WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { MonitorItem, MonitorStatus, WorkspaceRole } from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { PaginationComponent } from '../../components/pagination';
import {
  Button,
  Card,
  Space,
  Tag,
  Text,
  Title,
  Tooltip,
  toast,
} from '../../components/ui';
import {
  useAuth,
  useDebounce,
  useDeleteMonitorMutation,
  useMonitorsQuery,
  useProjectsQuery,
  useQueryParams,
  useToggleMonitorMutation,
  useTranslation,
} from '../../hooks';
import {
  MonitorDetailDrawer,
  MonitorFilter,
  MonitorModal,
  MonitorSummaryCards,
  MonitorTable,
} from './components';

const DEFAULT_PAGE_SIZE = 10;

export function MonitorsPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('monitor');
  const { getString, getEnum, getPositiveInt, setParams, clearParams } = useQueryParams();

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canEdit = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.MEMBER;
  const canDelete = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const projectsQuery = useProjectsQuery(workspaceId);
  const monitorsQuery = useMonitorsQuery(workspaceId);
  const toggleMutation = useToggleMonitorMutation(workspaceId);
  const deleteMutation = useDeleteMonitorMutation(workspaceId);

  const urlSearch = getString('search') ?? '';
  const filterProjectId = getString('projectId');
  const filterStatus = getEnum<MonitorStatus>('status', MONITOR_STATUS_VALUES);
  const currentPage = getPositiveInt('page', 1);
  const pageSize = getPositiveInt('pageSize', DEFAULT_PAGE_SIZE);

  const [search, setSearch] = useState(urlSearch);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingMonitor, setEditingMonitor] = useState<MonitorItem | null>(null);
  const [detailMonitor, setDetailMonitor] = useState<MonitorItem | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      setParams({ search: trimmed || undefined, page: undefined });
    }
  }, [debouncedSearch, urlSearch, setParams]);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const monitors = useMemo(() => monitorsQuery.data ?? [], [monitorsQuery.data]);
  const hasActiveFilter =
    Boolean(filterProjectId) || Boolean(filterStatus) || search.trim().length > 0;

  const filteredMonitors = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return monitors.filter((item) => {
      if (filterProjectId && item.projectId !== filterProjectId) {
        return false;
      }
      if (filterStatus && item.status !== filterStatus) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.url.toLowerCase().includes(keyword) ||
        item.projectName.toLowerCase().includes(keyword)
      );
    });
  }, [monitors, filterProjectId, filterStatus, debouncedSearch]);

  const pagedMonitors = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMonitors.slice(start, start + pageSize);
  }, [filteredMonitors, currentPage, pageSize]);

  const handlePageChange = (page: number, nextPageSize: number) => {
    if (nextPageSize !== pageSize) {
      setParams({
        pageSize: nextPageSize === DEFAULT_PAGE_SIZE ? undefined : nextPageSize,
        page: undefined,
      });
      return;
    }
    setParams({ page: page <= 1 ? undefined : page });
  };

  const handleResetFilters = () => {
    setSearch('');
    clearParams(['search', 'projectId', 'status', 'page']);
  };

  const handleToggleMonitor = async (monitor: MonitorItem) => {
    setTogglingId(monitor.id);
    try {
      const nextActive = !monitor.isActive;
      const updated = await toggleMutation.mutateAsync({
        monitorId: monitor.id,
        payload: { isActive: nextActive },
      });
      toast.success(nextActive ? t('toast.resumeSuccess') : t('toast.pauseSuccess'));
      if (detailMonitor?.id === monitor.id) {
        setDetailMonitor(updated);
      }
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.toggleFailed')));
    } finally {
      setTogglingId(null);
    }
  };

  const handleDeleteMonitor = async (monitor: MonitorItem): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(monitor.id);
      toast.success(t('toast.deleteSuccess'));
      if (detailMonitor?.id === monitor.id) {
        setDetailMonitor(null);
      }
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.deleteFailed')));
      return false;
    }
  };

  const canCreate = canEdit && projects.length > 0;

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{monitors.length}</Tag>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>

        {canEdit && (
          <Tooltip title={projects.length === 0 ? t('noProjectHint') : undefined}>
            <Button
              type="primary"
              icon={<Plus size={16} />}
              disabled={projects.length === 0}
              onClick={() => setCreateOpen(true)}
            >
              {t('createButton')}
            </Button>
          </Tooltip>
        )}
      </div>

      <MonitorSummaryCards monitors={monitors} />

      <Card className="!rounded-xl border border-solid border-border">
        <MonitorFilter
          search={search}
          onSearchChange={setSearch}
          projects={projects}
          selectedProjectId={filterProjectId}
          onProjectChange={(val) => setParams({ projectId: val, page: undefined })}
          selectedStatus={filterStatus}
          onStatusChange={(val) => setParams({ status: val, page: undefined })}
          onReset={handleResetFilters}
          hasActiveFilter={hasActiveFilter}
        />

        <MonitorTable
          monitors={pagedMonitors}
          loading={monitorsQuery.isLoading}
          deleting={deleteMutation.isPending}
          togglingId={togglingId}
          canEdit={canEdit}
          canDelete={canDelete}
          canCreate={canCreate}
          hasActiveFilter={hasActiveFilter}
          onCreateMonitor={() => setCreateOpen(true)}
          onResetFilter={handleResetFilters}
          onViewDetail={setDetailMonitor}
          onToggle={(monitor) => void handleToggleMonitor(monitor)}
          onEdit={setEditingMonitor}
          onDelete={handleDeleteMonitor}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredMonitors.length}
          summary={t('filters.result', {
            count: filteredMonitors.length,
            total: monitors.length,
          })}
          onChange={handlePageChange}
        />
      </Card>

      <MonitorModal
        open={createOpen}
        mode="create"
        workspaceId={workspaceId}
        projects={projects}
        onClose={() => setCreateOpen(false)}
      />

      <MonitorModal
        open={Boolean(editingMonitor)}
        mode="edit"
        initialMonitor={editingMonitor}
        workspaceId={workspaceId}
        projects={projects}
        onClose={() => setEditingMonitor(null)}
      />

      <MonitorDetailDrawer
        monitor={detailMonitor}
        workspaceId={workspaceId}
        canEdit={canEdit}
        toggling={togglingId === detailMonitor?.id}
        onToggle={(monitor) => void handleToggleMonitor(monitor)}
        onClose={() => setDetailMonitor(null)}
      />
    </Space>
  );
}
