import type {
  EnvironmentItem,
  ProjectDetail,
  ProjectSummary,
} from '@devpulse/shared-types';
import type {
  EnvironmentRecord,
  ProjectDetailRecord,
  ProjectSummaryRecord,
} from './project.types';

export class ProjectMapper {
  static toEnvironmentItem(record: EnvironmentRecord): EnvironmentItem {
    return {
      id: record.id,
      projectId: record.projectId,
      name: record.name,
      slug: record.slug,
      type: record.type,
      createdAt: record.createdAt.toISOString(),
    };
  }

  static toEnvironmentList(records: EnvironmentRecord[]): EnvironmentItem[] {
    return records.map((item) => ProjectMapper.toEnvironmentItem(item));
  }

  static toProjectSummary(record: ProjectSummaryRecord): ProjectSummary {
    return {
      id: record.id,
      workspaceId: record.workspaceId,
      name: record.name,
      slug: record.slug,
      description: record.description,
      environmentCount: record._count.environments,
      apiKeyCount: record._count.apiKeys,
      createdAt: record.createdAt.toISOString(),
      updatedAt: record.updatedAt.toISOString(),
    };
  }

  static toProjectSummaryList(records: ProjectSummaryRecord[]): ProjectSummary[] {
    return records.map((item) => ProjectMapper.toProjectSummary(item));
  }

  static toProjectDetail(record: ProjectDetailRecord): ProjectDetail {
    return {
      ...ProjectMapper.toProjectSummary(record),
      environments: ProjectMapper.toEnvironmentList(record.environments),
    };
  }
}
