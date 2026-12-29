import type { ReactElement } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import type { WorkspaceRole } from '@devpulse/shared-types';
import { Button, Col, Input, Row, Select } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { WorkspaceMemberFilterProps } from './workspace-components.types';

const ROLE_FILTER_OPTIONS: Array<{ value: WorkspaceRole; label: WorkspaceRole }> = [
  { value: 'OWNER', label: 'OWNER' },
  { value: 'ADMIN', label: 'ADMIN' },
  { value: 'MEMBER', label: 'MEMBER' },
  { value: 'VIEWER', label: 'VIEWER' },
];

export function WorkspaceMemberFilter({
  search,
  onSearchChange,
  selectedRole,
  onRoleChange,
  onReset,
  hasActiveFilter,
}: WorkspaceMemberFilterProps): ReactElement {
  const { t } = useTranslation('workspace');

  return (
    <div className="mb-4 border-0 border-b border-solid border-border pb-4">
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} md={hasActiveFilter ? 12 : 16} lg={hasActiveFilter ? 13 : 16}>
          <Input
            allowClear
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('members.searchPlaceholder')}
            prefix={<Search size={14} className="text-muted" />}
            className="w-full"
          />
        </Col>
        <Col xs={24} md={8} lg={hasActiveFilter ? 7 : 8}>
          <Select<WorkspaceRole | undefined>
            allowClear
            placeholder={t('members.filterAllRoles')}
            value={selectedRole}
            onChange={onRoleChange}
            className="w-full"
            options={ROLE_FILTER_OPTIONS}
          />
        </Col>
        {hasActiveFilter && (
          <Col xs={24} md={4}>
            <Button icon={<RotateCcw size={14} />} onClick={onReset} className="w-full">
              {t('members.filters.reset')}
            </Button>
          </Col>
        )}
      </Row>
    </div>
  );
}
