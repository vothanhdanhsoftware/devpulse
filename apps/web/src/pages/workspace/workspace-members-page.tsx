import { useEffect, useMemo, useState, type ReactElement } from 'react';
import { Check, Copy, Link2, Pencil, UserPlus } from 'lucide-react';
import { WORKSPACE_ROLE_WEIGHT } from '@devpulse/shared-constants';
import type { WorkspaceMemberItem, WorkspaceRole } from '@devpulse/shared-types';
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
  useRemoveWorkspaceMemberMutation,
  useTranslation,
  useUpdateWorkspaceMemberRoleMutation,
  useWorkspaceMembersQuery,
} from '../../hooks';
import { copyToClipboard } from '../../utils';
import {
  WorkspaceInviteModal,
  WorkspaceInvitesDrawer,
  WorkspaceMemberFilter,
  WorkspaceMemberTable,
  WorkspaceRenameModal,
  WorkspaceSummaryCards,
  type AssignableWorkspaceRole,
} from './components';

const DEFAULT_PAGE_SIZE = 10;

export function WorkspaceMembersPage(): ReactElement | null {
  const { currentWorkspace, user } = useAuth();
  const { t } = useTranslation('workspace');

  const [inviteOpen, setInviteOpen] = useState(false);
  const [invitesDrawerOpen, setInvitesDrawerOpen] = useState(false);
  const [renameOpen, setRenameOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [filterRole, setFilterRole] = useState<WorkspaceRole | undefined>(undefined);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [copiedSlug, setCopiedSlug] = useState(false);

  const debouncedSearch = useDebounce(search, 250);

  const workspaceId = currentWorkspace?.id;
  const membersQuery = useWorkspaceMembersQuery(workspaceId);
  const updateRoleMutation = useUpdateWorkspaceMemberRoleMutation(workspaceId);
  const removeMemberMutation = useRemoveWorkspaceMemberMutation(workspaceId);

  const callerRole: WorkspaceRole = currentWorkspace?.role ?? 'VIEWER';
  const canManageWorkspace =
    WORKSPACE_ROLE_WEIGHT[callerRole] >= WORKSPACE_ROLE_WEIGHT.ADMIN;

  const members = useMemo(() => membersQuery.data ?? [], [membersQuery.data]);
  const hasActiveFilter = search.trim().length > 0 || Boolean(filterRole);

  const filteredMembers = useMemo(() => {
    const keyword = debouncedSearch.trim().toLowerCase();
    return members.filter((item) => {
      if (filterRole && item.role !== filterRole) {
        return false;
      }
      if (!keyword) {
        return true;
      }
      return (
        item.fullName.toLowerCase().includes(keyword) ||
        item.email.toLowerCase().includes(keyword)
      );
    });
  }, [members, filterRole, debouncedSearch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filterRole, workspaceId]);

  const pagedMembers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredMembers.slice(start, start + pageSize);
  }, [filteredMembers, currentPage, pageSize]);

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
    setFilterRole(undefined);
    setCurrentPage(1);
  };

  const handleCopySlug = async (slug: string) => {
    const copied = await copyToClipboard(slug);
    if (copied) {
      setCopiedSlug(true);
      toast.success(t('info.copySuccess', { value: slug }));
      window.setTimeout(() => setCopiedSlug(false), 1500);
    } else {
      toast.error(t('info.copyFailed'));
    }
  };

  const handleChangeRole = async (
    member: WorkspaceMemberItem,
    nextRole: AssignableWorkspaceRole,
  ) => {
    try {
      await updateRoleMutation.mutateAsync({
        memberId: member.id,
        payload: { role: nextRole },
      });
      toast.success(
        t('members.toast.roleUpdateSuccess', {
          name: member.fullName,
          role: nextRole,
        }),
      );
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.roleUpdateFailed')));
    }
  };

  const handleRemoveMember = async (member: WorkspaceMemberItem) => {
    try {
      await removeMemberMutation.mutateAsync(member.id);
      toast.success(t('members.toast.removeSuccess'));
    } catch (error) {
      toast.error(extractApiErrorMessage(error, t('members.toast.removeFailed')));
    }
  };

  if (!currentWorkspace) {
    return null;
  }

  return (
    <Space direction="vertical" size={20} className="w-full">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Title level={4} className="!m-0">
              {t('members.title')}
            </Title>
            <Tag className="!m-0 rounded-full font-medium">{members.length}</Tag>
            <div className="inline-flex items-center gap-1 rounded-md border border-solid border-border bg-surface px-2 py-0.5">
              <code className="font-mono text-xs text-secondary">
                {currentWorkspace.slug}
              </code>
              <Tooltip title={copiedSlug ? t('info.copiedSlug') : t('info.copySlug')}>
                <Button
                  type="text"
                  size="small"
                  aria-label={t('info.copySlug')}
                  icon={
                    copiedSlug ? (
                      <Check size={12} className="text-success" />
                    ) : (
                      <Copy size={12} className="text-muted" />
                    )
                  }
                  onClick={() => void handleCopySlug(currentWorkspace.slug)}
                />
              </Tooltip>
            </div>
          </div>
          <Text type="secondary" className="mt-1 block text-sm">
            {t('members.subtitle', { workspace: currentWorkspace.name })}
          </Text>
        </div>

        {canManageWorkspace && (
          <Space wrap>
            <Button icon={<Pencil size={15} />} onClick={() => setRenameOpen(true)}>
              {t('info.renameButton')}
            </Button>
            <Button icon={<Link2 size={15} />} onClick={() => setInvitesDrawerOpen(true)}>
              {t('invites.button')}
            </Button>
            <Button
              type="primary"
              icon={<UserPlus size={16} />}
              onClick={() => setInviteOpen(true)}
            >
              {t('members.addButton')}
            </Button>
          </Space>
        )}
      </div>

      <WorkspaceSummaryCards members={members} callerRole={callerRole} />

      <Card className="!rounded-xl border border-solid border-border">
        <WorkspaceMemberFilter
          search={search}
          onSearchChange={setSearch}
          selectedRole={filterRole}
          onRoleChange={setFilterRole}
          onReset={handleResetFilters}
          hasActiveFilter={hasActiveFilter}
        />

        <WorkspaceMemberTable
          members={pagedMembers}
          loading={membersQuery.isLoading}
          currentUserId={user?.id}
          callerRole={callerRole}
          canManageWorkspace={canManageWorkspace}
          hasActiveFilter={hasActiveFilter}
          onInvite={() => setInviteOpen(true)}
          onResetFilter={handleResetFilters}
          onChangeRole={(member, nextRole) => void handleChangeRole(member, nextRole)}
          onRemoveMember={(member) => void handleRemoveMember(member)}
        />

        <PaginationComponent
          currentPage={currentPage}
          pageSize={pageSize}
          total={filteredMembers.length}
          summary={t('members.filters.result', {
            count: filteredMembers.length,
            total: members.length,
          })}
          onChange={handlePageChange}
        />
      </Card>

      <WorkspaceInviteModal
        open={inviteOpen}
        workspaceId={workspaceId}
        callerRole={callerRole}
        onClose={() => setInviteOpen(false)}
      />

      <WorkspaceRenameModal
        open={renameOpen}
        workspaceId={workspaceId}
        currentName={currentWorkspace.name}
        onClose={() => setRenameOpen(false)}
      />

      <WorkspaceInvitesDrawer
        open={invitesDrawerOpen}
        workspaceId={workspaceId}
        callerRole={callerRole}
        onClose={() => setInvitesDrawerOpen(false)}
      />
    </Space>
  );
}
