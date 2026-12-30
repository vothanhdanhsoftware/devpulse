import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Code2, RotateCcw, Search } from 'lucide-react';
import {
  ERROR_GROUP_STATUS_VALUES,
  WORKSPACE_ROLE_WEIGHT,
} from '@devpulse/shared-constants';
import type {
  ErrorGroupItem,
  ErrorGroupStatus,
  WorkspaceRole,
} from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { TelemetryQuickstartModal } from '../../components';
import { PaginationComponent } from '../../components/pagination';
import {
  Button,
  Card,
  Col,
  Input,
  Row,
  Segmented,
  Select,
  Space,
  Text,
  Title,
  toast,
} from '../../components/ui';
import {
  useAuth,
  useDebounce,
  useErrorGroupsQuery,
  useProjectsQuery,
  useQueryParams,
  useTelemetryOverviewQuery,
  useTranslation,
  useUpdateErrorGroupStatusMutation,
} from '../../hooks';
import {
  TelemetryCharts,
  TelemetryErrorDrawer,
  TelemetryErrorsTable,
  TelemetryRoutesTable,
  TelemetrySummaryCards,
  type TelemetryTabKey,
} from './components';

const DEFAULT_PAGE_SIZE = 10;
const TELEMETRY_TAB_VALUES: readonly TelemetryTabKey[] = ['routes', 'errors'];

export function TelemetryPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('telemetry');
  const { t: tCommon } = useTranslation('common');
  const { getString, getEnum, getPositiveInt, setParams, clearParams } = useQueryParams();

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManage = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.MEMBER;

  const urlSearch = getString('search') ?? '';
  const selectedProjectId = getString('projectId');
  const activeTab = getEnum<TelemetryTabKey>('tab', TELEMETRY_TAB_VALUES) ?? 'routes';
  const filterErrorStatus = getEnum<ErrorGroupStatus>(
    'status',
    ERROR_GROUP_STATUS_VALUES,
  );
  const currentPage = getPositiveInt('page', 1);
  const pageSize = getPositiveInt('pageSize', DEFAULT_PAGE_SIZE);

  const [search, setSearch] = useState(urlSearch);
  const [selectedError, setSelectedError] = useState<ErrorGroupItem | null>(null);
  const [actingId, setActingId] = useState<string | null>(null);
  const [quickstartOpen, setQuickstartOpen] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      setParams({ search: trimmed || undefined, page: undefined });
    }
  }, [debouncedSearch, urlSearch, setParams]);

  const projectsQuery = useProjectsQuery(workspaceId);
  const overviewQuery = useTelemetryOverviewQuery(workspaceId, selectedProjectId);
  const errorsQuery = useErrorGroupsQuery(workspaceId, selectedProjectId);
  const updateStatusMutation = useUpdateErrorGroupStatusMutation(workspaceId);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const overview = overviewQuery.data;
  const routes = useMemo(() => overview?.topRoutes ?? [], [overview?.topRoutes]);
  const errors = useMemo(() => errorsQuery.data ?? [], [errorsQuery.data]);

  const filteredRoutes = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    if (!keyword) return routes;
    return routes.filter(
      (item) =>
        item.route.toLowerCase().includes(keyword) ||
        item.method.toLowerCase().includes(keyword),
    );
  }, [routes, debouncedSearch]);

  const filteredErrors = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return errors.filter((item) => {
      if (filterErrorStatus && item.status !== filterErrorStatus) {
        return false;
      }
      if (!keyword) return true;
      return (
        item.name.toLowerCase().includes(keyword) ||
        item.message.toLowerCase().includes(keyword) ||
        (item.route?.toLowerCase().includes(keyword) ?? false)
      );
    });
  }, [errors, filterErrorStatus, debouncedSearch]);

  const pagedRoutes = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredRoutes.slice(start, start + pageSize);
  }, [filteredRoutes, currentPage, pageSize]);

  const pagedErrors = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredErrors.slice(start, start + pageSize);
  }, [filteredErrors, currentPage, pageSize]);

  const hasActiveFilter =
    search.trim().length > 0 || (activeTab === 'errors' && Boolean(filterErrorStatus));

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
    clearParams(['search', 'status', 'page']);
  };

  const handleChangeErrorStatus = async (
    errorGroup: ErrorGroupItem,
    status: ErrorGroupStatus,
  ) => {
    setActingId(errorGroup.id);
    try {
      const updated = await updateStatusMutation.mutateAsync({
        errorGroupId: errorGroup.id,
        payload: { status },
      });
      toast.success(t('toast.statusUpdated'));
      if (selectedError?.id === errorGroup.id) {
        setSelectedError(updated);
      }
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.statusUpdateFailed')));
    } finally {
      setActingId(null);
    }
  };

  const errorStatusOptions = ERROR_GROUP_STATUS_VALUES.map((status) => ({
    value: status,
    label: t(`errorStatus.${status}`),
  }));

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <Title level={4} className="!m-0">
            {t('title')}
          </Title>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>

        <div className="flex w-full flex-wrap items-center gap-2.5 sm:w-auto">
          <Select<string | undefined>
            allowClear
            value={selectedProjectId}
            onChange={(val) => setParams({ projectId: val, page: undefined })}
            placeholder={t('filterAllProjects')}
            className="w-full sm:w-[220px]"
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
          <Button
            icon={<Code2 size={15} />}
            onClick={() => setQuickstartOpen(true)}
            className="w-full sm:w-auto"
          >
            {tCommon('quickstart.button')}
          </Button>
        </div>
      </div>

      <TelemetrySummaryCards overview={overview} />

      <TelemetryCharts overview={overview} />

      <Card className="!rounded-xl border border-solid border-border">
        <div className="mb-4">
          <Segmented<TelemetryTabKey>
            value={activeTab}
            onChange={(val) => {
              setSearch('');
              setParams({
                tab: val === 'routes' ? undefined : val,
                search: undefined,
                status: undefined,
                page: undefined,
              });
            }}
            options={[
              {
                value: 'routes',
                label: t('tabs.routes', { count: routes.length }),
              },
              {
                value: 'errors',
                label: t('tabs.errors', { count: errors.length }),
              },
            ]}
          />
        </div>

        <div className="mb-4 border-0 border-b border-solid border-border pb-4">
          <Row gutter={[12, 12]} align="middle">
            <Col
              xs={24}
              md={
                activeTab === 'errors'
                  ? hasActiveFilter
                    ? 12
                    : 16
                  : hasActiveFilter
                    ? 20
                    : 24
              }
            >
              <Input
                allowClear
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={
                  activeTab === 'routes' ? t('searchRoutes') : t('searchErrors')
                }
                prefix={<Search size={14} className="text-muted" />}
                className="w-full"
              />
            </Col>
            {activeTab === 'errors' && (
              <Col xs={24} md={hasActiveFilter ? 8 : 8}>
                <Select<ErrorGroupStatus | undefined>
                  allowClear
                  value={filterErrorStatus}
                  onChange={(val) => setParams({ status: val, page: undefined })}
                  placeholder={t('filterAllStatuses')}
                  className="w-full"
                  options={errorStatusOptions}
                />
              </Col>
            )}
            {hasActiveFilter && (
              <Col xs={24} md={4}>
                <Button
                  icon={<RotateCcw size={14} />}
                  onClick={handleResetFilters}
                  className="w-full"
                >
                  {t('resetFilter')}
                </Button>
              </Col>
            )}
          </Row>
        </div>

        {activeTab === 'routes' ? (
          <>
            <TelemetryRoutesTable
              routes={pagedRoutes}
              loading={overviewQuery.isLoading}
              hasActiveFilter={hasActiveFilter}
              onResetFilter={handleResetFilters}
            />
            <PaginationComponent
              currentPage={currentPage}
              pageSize={pageSize}
              total={filteredRoutes.length}
              summary={t('resultRoutes', {
                count: filteredRoutes.length,
                total: routes.length,
              })}
              onChange={handlePageChange}
            />
          </>
        ) : (
          <>
            <TelemetryErrorsTable
              errors={pagedErrors}
              loading={errorsQuery.isLoading}
              actingId={actingId}
              canManage={canManage}
              hasActiveFilter={hasActiveFilter}
              onResetFilter={handleResetFilters}
              onSelectError={setSelectedError}
              onChangeStatus={(errorGroup, status) =>
                void handleChangeErrorStatus(errorGroup, status)
              }
            />
            <PaginationComponent
              currentPage={currentPage}
              pageSize={pageSize}
              total={filteredErrors.length}
              summary={t('resultErrors', {
                count: filteredErrors.length,
                total: errors.length,
              })}
              onChange={handlePageChange}
            />
          </>
        )}
      </Card>

      <TelemetryErrorDrawer
        error={selectedError}
        canManage={canManage}
        acting={actingId === selectedError?.id}
        onChangeStatus={(errorGroup, status) =>
          void handleChangeErrorStatus(errorGroup, status)
        }
        onClose={() => setSelectedError(null)}
      />

      <TelemetryQuickstartModal
        open={quickstartOpen}
        onClose={() => setQuickstartOpen(false)}
      />
    </Space>
  );
}
