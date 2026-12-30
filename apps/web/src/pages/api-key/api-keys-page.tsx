import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Code2, Plus } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { ApiKeyItem, ApiKeyStatus, WorkspaceRole } from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { TelemetryQuickstartModal } from '../../components';
import { PaginationComponent } from '../../components/pagination';
import { Button, Card, Space, Tag, Text, Title, toast } from '../../components/ui';
import {
  useApiKeysQuery,
  useAuth,
  useDebounce,
  useProjectsQuery,
  useQueryParams,
  useRevokeApiKeyMutation,
  useTranslation,
} from '../../hooks';
import {
  ApiKeyCreateModal,
  ApiKeyFilter,
  ApiKeyRevealModal,
  ApiKeySummaryCards,
  ApiKeyTable,
} from './components';

const DEFAULT_PAGE_SIZE = 10;
const API_KEY_STATUS_VALUES: readonly ApiKeyStatus[] = ['ACTIVE', 'REVOKED'];

export function ApiKeysPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('apiKey');
  const { t: tCommon } = useTranslation('common');
  const { getString, getEnum, getPositiveInt, setParams, clearParams } = useQueryParams();

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManageKeys = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const urlSearch = getString('search') ?? '';
  const filterProjectId = getString('projectId');
  const filterStatus = getEnum<ApiKeyStatus>('status', API_KEY_STATUS_VALUES);
  const currentPage = getPositiveInt('page', 1);
  const pageSize = getPositiveInt('pageSize', DEFAULT_PAGE_SIZE);

  const [search, setSearch] = useState(urlSearch);
  const [createOpen, setCreateOpen] = useState(false);
  const [revealedKey, setRevealedKey] = useState<string | null>(null);
  const [quickstartOpen, setQuickstartOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      setParams({ search: trimmed || undefined, page: undefined });
    }
  }, [debouncedSearch, urlSearch, setParams]);

  const projectsQuery = useProjectsQuery(workspaceId);
  const apiKeysQuery = useApiKeysQuery(
    workspaceId,
    filterProjectId,
    undefined,
    debouncedSearch,
  );
  const revokeKeyMutation = useRevokeApiKeyMutation(workspaceId);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const apiKeys = useMemo(() => apiKeysQuery.data ?? [], [apiKeysQuery.data]);
  const hasActiveFilter =
    Boolean(filterProjectId) || Boolean(filterStatus) || search.trim().length > 0;

  const filteredApiKeys = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return apiKeys.filter((item) => {
      if (filterStatus && item.status !== filterStatus) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.maskedKey.toLowerCase().includes(keyword) ||
        item.projectName.toLowerCase().includes(keyword) ||
        item.environmentName.toLowerCase().includes(keyword)
      );
    });
  }, [apiKeys, filterStatus, debouncedSearch]);

  const pagedApiKeys = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredApiKeys.slice(start, start + pageSize);
  }, [filteredApiKeys, currentPage, pageSize]);

  const handleRevoke = async (item: ApiKeyItem): Promise<boolean> => {
    try {
      await revokeKeyMutation.mutateAsync(item.id);
      toast.success(t('toast.revokeSuccess'));
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.revokeFailed')));
      return false;
    }
  };

  const handleResetFilters = () => {
    setSearch('');
    clearParams(['search', 'projectId', 'status', 'page']);
  };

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

  const canCreateKey = canManageKeys && projects.length > 0;

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{apiKeys.length}</Tag>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>

        <Space wrap>
          <Button icon={<Code2 size={15} />} onClick={() => setQuickstartOpen(true)}>
            {tCommon('quickstart.button')}
          </Button>
          {canManageKeys && (
            <Button
              type="primary"
              icon={<Plus size={16} />}
              disabled={projects.length === 0}
              onClick={() => setCreateOpen(true)}
            >
              {t('createButton')}
            </Button>
          )}
        </Space>
      </div>

      <ApiKeySummaryCards apiKeys={apiKeys} totalProjects={projects.length} />

      <Card className="!rounded-xl border border-solid border-border">
        <ApiKeyFilter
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

        <ApiKeyTable
          apiKeys={pagedApiKeys}
          loading={apiKeysQuery.isLoading}
          revoking={revokeKeyMutation.isPending}
          canManageKeys={canManageKeys}
          canCreateKey={canCreateKey}
          hasActiveFilter={hasActiveFilter}
          onCreateKey={() => setCreateOpen(true)}
          onResetFilter={handleResetFilters}
          onRevoke={handleRevoke}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredApiKeys.length}
          summary={t('filters.result', {
            count: filteredApiKeys.length,
            total: apiKeys.length,
          })}
          onChange={handlePageChange}
        />
      </Card>

      <ApiKeyCreateModal
        open={createOpen}
        workspaceId={workspaceId}
        projects={projects}
        onClose={() => setCreateOpen(false)}
        onCreated={setRevealedKey}
      />

      <ApiKeyRevealModal plainKey={revealedKey} onClose={() => setRevealedKey(null)} />

      <TelemetryQuickstartModal
        open={quickstartOpen}
        onClose={() => setQuickstartOpen(false)}
      />
    </Space>
  );
}
