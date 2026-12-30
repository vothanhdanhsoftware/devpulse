import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { ProjectSummary, WorkspaceRole } from '@devpulse/shared-types';
import { extractApiErrorMessage } from '../../apis';
import { PaginationComponent } from '../../components/pagination';
import { Button, Card, Space, Tag, Text, Title, toast } from '../../components/ui';
import { ROUTES } from '../../configs';
import {
  useAuth,
  useDebounce,
  useDeleteProjectMutation,
  useProjectsQuery,
  useQueryParams,
  useTranslation,
} from '../../hooks';
import {
  ProjectEnvironmentsDrawer,
  ProjectFilter,
  ProjectModal,
  ProjectSummaryCards,
  ProjectTable,
  type ProjectSortBy,
} from './components';

const DEFAULT_SORT: ProjectSortBy = 'newest';
const DEFAULT_PAGE_SIZE = 10;
const PROJECT_SORT_VALUES: readonly ProjectSortBy[] = [
  'newest',
  'oldest',
  'nameAsc',
  'mostEnvs',
];

export function ProjectsPage(): ReactElement {
  const { currentWorkspace } = useAuth();
  const { t } = useTranslation('project');
  const navigate = useNavigate();
  const { getString, getEnum, getPositiveInt, setParams, clearParams } = useQueryParams();

  const workspaceId = currentWorkspace?.id;
  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canEdit = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.MEMBER;
  const canDelete = WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const projectsQuery = useProjectsQuery(workspaceId);
  const deleteMutation = useDeleteProjectMutation(workspaceId);

  const urlSearch = getString('search') ?? '';
  const sortBy = getEnum<ProjectSortBy>('sort', PROJECT_SORT_VALUES) ?? DEFAULT_SORT;
  const currentPage = getPositiveInt('page', 1);
  const pageSize = getPositiveInt('pageSize', DEFAULT_PAGE_SIZE);

  const [search, setSearch] = useState(urlSearch);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectSummary | null>(null);
  const [envDrawerProject, setEnvDrawerProject] = useState<ProjectSummary | null>(null);

  const debouncedSearch = useDebounce(search, 250);

  useEffect(() => {
    const trimmed = debouncedSearch.trim();
    if (trimmed !== urlSearch) {
      setParams({ search: trimmed || undefined, page: undefined });
    }
  }, [debouncedSearch, urlSearch, setParams]);

  const projects = useMemo(() => projectsQuery.data ?? [], [projectsQuery.data]);
  const hasActiveFilter = search.trim().length > 0 || sortBy !== DEFAULT_SORT;

  const filteredProjects = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    const matched = keyword
      ? projects.filter(
          (item) =>
            item.name.toLowerCase().includes(keyword) ||
            item.slug.toLowerCase().includes(keyword) ||
            (item.description?.toLowerCase().includes(keyword) ?? false),
        )
      : [...projects];

    matched.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
        case 'nameAsc':
          return a.name.localeCompare(b.name);
        case 'mostEnvs':
          return b.environmentCount - a.environmentCount || a.name.localeCompare(b.name);
        case 'newest':
        default:
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
      }
    });

    return matched;
  }, [projects, debouncedSearch, sortBy]);

  const pagedProjects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProjects.slice(start, start + pageSize);
  }, [filteredProjects, currentPage, pageSize]);

  const handleSortChange = (nextSort: ProjectSortBy) => {
    setParams({
      sort: nextSort === DEFAULT_SORT ? undefined : nextSort,
      page: undefined,
    });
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

  const handleResetFilters = () => {
    setSearch('');
    clearParams(['search', 'sort', 'page']);
  };

  const handleDeleteProject = async (project: ProjectSummary): Promise<boolean> => {
    try {
      await deleteMutation.mutateAsync(project.id);
      toast.success(t('toast.deleteSuccess'));
      if (envDrawerProject?.id === project.id) {
        setEnvDrawerProject(null);
      }
      return true;
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('toast.deleteFailed')));
      return false;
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
            <Tag className="!m-0 rounded-full font-medium">{projects.length}</Tag>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('subtitle')}
          </Text>
        </div>

        {canEdit && (
          <Button
            type="primary"
            icon={<Plus size={16} />}
            onClick={() => setCreateOpen(true)}
          >
            {t('createButton')}
          </Button>
        )}
      </div>

      <ProjectSummaryCards projects={projects} />

      <Card className="!rounded-xl border border-solid border-border">
        <ProjectFilter
          search={search}
          sortBy={sortBy}
          onSearchChange={setSearch}
          onSortChange={handleSortChange}
          onReset={handleResetFilters}
          hasActiveFilter={hasActiveFilter}
        />

        <ProjectTable
          projects={pagedProjects}
          loading={projectsQuery.isLoading}
          deleting={deleteMutation.isPending}
          canEdit={canEdit}
          canDelete={canDelete}
          hasActiveFilter={hasActiveFilter}
          onCreateProject={() => setCreateOpen(true)}
          onResetFilter={handleResetFilters}
          onViewEnvironments={setEnvDrawerProject}
          onViewApiKeys={() => navigate(ROUTES.API_KEYS)}
          onEdit={setEditingProject}
          onDelete={handleDeleteProject}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredProjects.length}
          summary={t('filters.result', {
            count: filteredProjects.length,
            total: projects.length,
          })}
          onChange={handlePageChange}
        />
      </Card>

      <ProjectModal
        open={createOpen}
        mode="create"
        workspaceId={workspaceId}
        onClose={() => setCreateOpen(false)}
      />

      <ProjectModal
        open={Boolean(editingProject)}
        mode="edit"
        initialProject={editingProject}
        workspaceId={workspaceId}
        onClose={() => setEditingProject(null)}
      />

      <ProjectEnvironmentsDrawer
        project={envDrawerProject}
        workspaceId={workspaceId}
        canEdit={canEdit}
        onClose={() => setEnvDrawerProject(null)}
      />
    </Space>
  );
}
