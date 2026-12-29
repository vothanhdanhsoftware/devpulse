import { Injectable } from '@nestjs/common';
import { DEFAULT_ENVIRONMENTS } from '@devpulse/shared-constants';
import type { EnvironmentType } from '@devpulse/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  EnvironmentRecord,
  ProjectDetailRecord,
  ProjectSummaryRecord,
} from './project.types';

const PROJECT_SUMMARY_SELECT = {
  id: true,
  workspaceId: true,
  name: true,
  slug: true,
  description: true,
  createdAt: true,
  updatedAt: true,
  _count: {
    select: {
      environments: true,
      apiKeys: true,
    },
  },
} as const;

const ENVIRONMENT_SELECT = {
  id: true,
  projectId: true,
  name: true,
  slug: true,
  type: true,
  createdAt: true,
} as const;

@Injectable()
export class ProjectRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByWorkspace(workspaceId: string): Promise<ProjectSummaryRecord[]> {
    return this.prisma.project.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      select: PROJECT_SUMMARY_SELECT,
    });
  }

  async findByIdInWorkspace(
    workspaceId: string,
    projectId: string,
  ): Promise<ProjectDetailRecord | null> {
    return this.prisma.project.findFirst({
      where: { id: projectId, workspaceId },
      select: {
        ...PROJECT_SUMMARY_SELECT,
        environments: {
          orderBy: { createdAt: 'asc' },
          select: ENVIRONMENT_SELECT,
        },
      },
    });
  }

  async slugExistsInWorkspace(workspaceId: string, slug: string): Promise<boolean> {
    const existing = await this.prisma.project.findUnique({
      where: {
        workspaceId_slug: {
          workspaceId,
          slug,
        },
      },
      select: { id: true },
    });
    return Boolean(existing);
  }

  async createWithDefaultEnvironments(
    workspaceId: string,
    name: string,
    slug: string,
    description?: string,
  ): Promise<ProjectDetailRecord> {
    return this.prisma.project.create({
      data: {
        workspaceId,
        name,
        slug,
        description: description ?? null,
        environments: {
          create: DEFAULT_ENVIRONMENTS.map((env) => ({
            name: env.name,
            slug: env.slug,
            type: env.type,
          })),
        },
      },
      select: {
        ...PROJECT_SUMMARY_SELECT,
        environments: {
          orderBy: { createdAt: 'asc' },
          select: ENVIRONMENT_SELECT,
        },
      },
    });
  }

  async updateProject(
    projectId: string,
    name: string,
    description?: string,
  ): Promise<ProjectDetailRecord> {
    return this.prisma.project.update({
      where: { id: projectId },
      data: {
        name,
        description: description ?? null,
      },
      select: {
        ...PROJECT_SUMMARY_SELECT,
        environments: {
          orderBy: { createdAt: 'asc' },
          select: ENVIRONMENT_SELECT,
        },
      },
    });
  }

  async deleteProject(projectId: string): Promise<void> {
    await this.prisma.project.delete({
      where: { id: projectId },
    });
  }

  async listEnvironments(projectId: string): Promise<EnvironmentRecord[]> {
    return this.prisma.environment.findMany({
      where: { projectId },
      orderBy: { createdAt: 'asc' },
      select: ENVIRONMENT_SELECT,
    });
  }

  async environmentSlugExists(projectId: string, slug: string): Promise<boolean> {
    const existing = await this.prisma.environment.findUnique({
      where: {
        projectId_slug: {
          projectId,
          slug,
        },
      },
      select: { id: true },
    });
    return Boolean(existing);
  }

  async createEnvironment(
    projectId: string,
    name: string,
    slug: string,
    type: EnvironmentType,
  ): Promise<EnvironmentRecord> {
    return this.prisma.environment.create({
      data: {
        projectId,
        name,
        slug,
        type,
      },
      select: ENVIRONMENT_SELECT,
    });
  }
}
