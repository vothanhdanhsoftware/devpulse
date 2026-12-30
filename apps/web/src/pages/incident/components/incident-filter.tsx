import type { ReactElement } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { INCIDENT_STATUS_VALUES } from '@devpulse/shared-constants';
import type { IncidentStatus } from '@devpulse/shared-types';
import { Button, Col, Input, Row, Select } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { IncidentFilterProps } from './incident-components.types';

export function IncidentFilter({
  search,
  onSearchChange,
  projects,
  selectedProjectId,
  onProjectChange,
  selectedStatus,
  onStatusChange,
  onReset,
  hasActiveFilter,
}: IncidentFilterProps): ReactElement {
  const { t } = useTranslation('incident');

  const statusOptions: Array<{ value: IncidentStatus; label: string }> =
    INCIDENT_STATUS_VALUES.map((status) => ({
      value: status,
      label: t(`status.${status}`),
    }));

  return (
    <div className="mb-4 border-0 border-b border-solid border-border pb-4">
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} lg={hasActiveFilter ? 10 : 12}>
          <Input
            allowClear
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('searchPlaceholder')}
            prefix={<Search size={14} className="text-muted" />}
            className="w-full"
          />
        </Col>
        <Col xs={24} sm={12} lg={hasActiveFilter ? 5 : 6}>
          <Select<string | undefined>
            allowClear
            placeholder={t('filterAllProjects')}
            value={selectedProjectId}
            onChange={onProjectChange}
            className="w-full"
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
        </Col>
        <Col xs={24} sm={12} lg={hasActiveFilter ? 5 : 6}>
          <Select<IncidentStatus | undefined>
            allowClear
            placeholder={t('filterAllStatuses')}
            value={selectedStatus}
            onChange={onStatusChange}
            className="w-full"
            options={statusOptions}
          />
        </Col>
        {hasActiveFilter && (
          <Col xs={24} lg={4}>
            <Button icon={<RotateCcw size={14} />} onClick={onReset} className="w-full">
              {t('filters.reset')}
            </Button>
          </Col>
        )}
      </Row>
    </div>
  );
}
