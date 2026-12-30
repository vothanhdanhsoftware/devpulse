import { useEffect, useMemo, useState, type ReactElement } from 'react';
import {
  INCIDENT_STATUS_VALUES,
  WORKSPACE_ROLE_WEIGHT,
} from '@devpulse/shared-constants';
import type { IncidentItem, IncidentStatus, WorkspaceRole } from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { PaginationComponent } from '../../components/pagination';
import { Card, Space, Tag, Text, Title, toast } from '../../components/ui';
import {
  useAcknowledgeIncidentMutation,
  useAuth,
  useDebounce,
  useIncidentsQuery,
  useProjectsQuery,
  useQueryParams,
  useResolveIncidentMutation,
  useTranslation,
} from '../../hooks';
import { IncidentFilter, IncidentSummaryCards, IncidentTable } from './components';

const DEFAULT_PAGE_SIZE = 10;

export function IncidentsPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('incident');
  const { getString, getEnum, getPositiveInt, setParams, clearParams } = useQueryParams();

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManage = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.MEMBER;

  const projectsQuery = useProjectsQuery(workspaceId);
  const incidentsQuery = useIncidentsQuery(workspaceId);
  const acknowledgeMutation = useAcknowledgeIncidentMutation(workspaceId);
  const resolveMutation = useResolveIncidentMutation(workspaceId);

  const urlSearch = getString('search') ?? '';
  const filterProjectId = getString('projectId');
  const filterStatus = getEnum<IncidentStatus>('status', INCIDENT_STATUS_VALUES);
  const currentPage = getPositiveInt('page', 1);
  const pageSize = getPositiveInt('pageSize', DEFAULT_PAGE_SIZE);

  const [search, setSearch] = useState(urlSearch);
  const [actingId, setActingId] = useState<string | null>(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      setParams({ search: trimmed || undefined, page: undefined });
    }
  }, [debouncedSearch, urlSearch, setParams]);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const incidents = useMemo(() => incidentsQuery.data ?? [], [incidentsQuery.data]);
  const hasActiveFilter =
    Boolean(filterProjectId) || Boolean(filterStatus) || search.trim().length > 0;

  const filteredIncidents = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return incidents.filter((item) => {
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
        item.title.toLowerCase().includes(keyword) ||
        (item.cause?.toLowerCase().includes(keyword) ?? false) ||
        item.monitorName.toLowerCase().includes(keyword) ||
        item.monitorUrl.toLowerCase().includes(keyword)
      );
    });
  }, [incidents, filterProjectId, filterStatus, debouncedSearch]);

  const pagedIncidents = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredIncidents.slice(start, start + pageSize);
  }, [filteredIncidents, currentPage, pageSize]);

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

  const handleAcknowledge = async (incident: IncidentItem) => {
    setActingId(incident.id);
    try {
      await acknowledgeMutation.mutateAsync(incident.id);
      toast.success(t('toast.acknowledgeSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.acknowledgeFailed')));
    } finally {
      setActingId(null);
    }
  };

  const handleResolve = async (incident: IncidentItem) => {
    setActingId(incident.id);
    try {
      await resolveMutation.mutateAsync(incident.id);
      toast.success(t('toast.resolveSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.resolveFailed')));
    } finally {
      setActingId(null);
    }
  };

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{incidents.length}</Tag>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>
      </div>

      <IncidentSummaryCards incidents={incidents} />

      <Card className="!rounded-xl border border-solid border-border">
        <IncidentFilter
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

        <IncidentTable
          incidents={pagedIncidents}
          loading={incidentsQuery.isLoading}
          actingId={actingId}
          canManage={canManage}
          hasActiveFilter={hasActiveFilter}
          onResetFilter={handleResetFilters}
          onAcknowledge={(incident) => void handleAcknowledge(incident)}
          onResolve={(incident) => void handleResolve(incident)}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredIncidents.length}
          summary={t('filters.result', {
            count: filteredIncidents.length,
            total: incidents.length,
          })}
          onChange={handlePageChange}
        />
      </Card>
    </Space>
  );
}
