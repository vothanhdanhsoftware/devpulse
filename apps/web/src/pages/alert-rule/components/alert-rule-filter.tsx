import type { ReactElement } from 'react';
import { RotateCcw, Search } from 'lucide-react';
import { Button, Col, Input, Row, Select } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { AlertRuleFilterProps } from './alert-components.types';

export function AlertRuleFilter({
  search,
  onSearchChange,
  projects,
  selectedProjectId,
  onProjectChange,
  onReset,
  hasActiveFilter,
}: AlertRuleFilterProps): ReactElement {
  const { t } = useTranslation('alert');

  return (
    <div className="mb-4 border-0 border-b border-solid border-border pb-4">
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} md={hasActiveFilter ? 12 : 16} lg={hasActiveFilter ? 13 : 16}>
          <Input
            allowClear
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('filters.searchRules')}
            prefix={<Search size={14} className="text-muted" />}
            className="w-full"
          />
        </Col>
        <Col xs={24} md={8} lg={hasActiveFilter ? 7 : 8}>
          <Select<string | undefined>
            allowClear
            placeholder={t('filters.allProjects')}
            value={selectedProjectId}
            onChange={onProjectChange}
            className="w-full"
            options={projects.map((p) => ({ value: p.id, label: p.name }))}
          />
        </Col>
        {hasActiveFilter && (
          <Col xs={24} md={4}>
            <Button icon={<RotateCcw size={14} />} onClick={onReset} className="w-full">
              {t('filters.reset')}
            </Button>
          </Col>
        )}
      </Row>
    </div>
  );
}
