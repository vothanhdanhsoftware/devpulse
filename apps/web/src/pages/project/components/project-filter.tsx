import type { ReactElement } from 'react';
import { ArrowUpDown, RotateCcw, Search } from 'lucide-react';
import { Button, Col, Input, Row, Select } from '../../../components/ui';
import { useTranslation } from '../../../hooks';
import type { ProjectFilterProps, ProjectSortBy } from './project-components.types';

export function ProjectFilter({
  search,
  sortBy,
  onSearchChange,
  onSortChange,
  onReset,
  hasActiveFilter,
}: ProjectFilterProps): ReactElement {
  const { t } = useTranslation('project');

  const sortOptions: Array<{ value: ProjectSortBy; label: string }> = [
    { value: 'newest', label: t('filters.sort.newest') },
    { value: 'oldest', label: t('filters.sort.oldest') },
    { value: 'nameAsc', label: t('filters.sort.nameAsc') },
    { value: 'mostEnvs', label: t('filters.sort.mostEnvs') },
  ];

  return (
    <div className="mb-4 border-0 border-b border-solid border-border pb-4">
      <Row gutter={[12, 12]} align="middle">
        <Col xs={24} md={hasActiveFilter ? 12 : 16} lg={hasActiveFilter ? 13 : 16}>
          <Input
            allowClear
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder={t('searchPlaceholder')}
            prefix={<Search size={14} className="text-muted" />}
            className="w-full"
          />
        </Col>
        <Col xs={24} md={8} lg={hasActiveFilter ? 7 : 8}>
          <Select<ProjectSortBy>
            value={sortBy}
            onChange={onSortChange}
            options={sortOptions}
            suffixIcon={<ArrowUpDown size={13} className="text-muted" />}
            aria-label={t('filters.sortLabel')}
            className="w-full"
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
