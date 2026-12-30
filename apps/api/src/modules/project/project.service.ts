import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { projectErrorTypes } from '@common';
import type {
  EnvironmentItem,
  ProjectDetail,
  ProjectSummary,
} from '@devpulse/shared-types';
import { slugify } from '@devpulse/shared-utils';
import type {
  CreateEnvironmentInput,
  CreateProjectInput,
  UpdateProjectInput,
} from '@devpulse/shared-validation';
import { ProjectMapper } from './project.mapper';
import { ProjectRepository } from './project.repository';

@Injectable()
export class ProjectService {
  constructor(private readonly projectRepository: ProjectRepository) {}

  async list(workspaceId: string): Promise<ProjectSummary[]> {
    const records = await this.projectRepository.listByWorkspace(workspaceId);
    return ProjectMapper.toProjectSummaryList(records);
  }

  async getById(workspaceId: string, projectId: string): Promise<ProjectDetail> {
    const project = await this.projectRepository.findByIdInWorkspace(
      workspaceId,
      projectId,
    );
    if (!project) {
      throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
    }
    return ProjectMapper.toProjectDetail(project);
  }

  async create(workspaceId: string, input: CreateProjectInput): Promise<ProjectDetail> {
    const slug = slugify(input.name) || 'project';
    const exists = await this.projectRepository.slugExistsInWorkspace(workspaceId, slug);
    if (exists) {
      throw new ConflictException(projectErrorTypes().PROJECT_SLUG_TAKEN);
    }

    const created = await this.projectRepository.createWithDefaultEnvironments(
      workspaceId,
      input.name,
      slug,
      input.description,
    );
    return ProjectMapper.toProjectDetail(created);
  }

  async update(
    workspaceId: string,
    projectId: string,
    input: UpdateProjectInput,
  ): Promise<ProjectDetail> {
    const existing = await this.projectRepository.findByIdInWorkspace(
      workspaceId,
      projectId,
    );
    if (!existing) {
      throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
    }

    const updated = await this.projectRepository.updateProject(
      existing.id,
      input.name,
      input.description,
    );
    return ProjectMapper.toProjectDetail(updated);
  }

  async remove(workspaceId: string, projectId: string): Promise<{ deletedId: string }> {
    const existing = await this.projectRepository.findByIdInWorkspace(
      workspaceId,
      projectId,
    );
    if (!existing) {
      throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
    }

    await this.projectRepository.deleteProject(existing.id);
    return { deletedId: existing.id };
  }

  async listEnvironments(
    workspaceId: string,
    projectId: string,
  ): Promise<EnvironmentItem[]> {
    const existing = await this.projectRepository.findByIdInWorkspace(
      workspaceId,
      projectId,
    );
    if (!existing) {
      throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
    }
    const records = await this.projectRepository.listEnvironments(existing.id);
    return ProjectMapper.toEnvironmentList(records);
  }

  async createEnvironment(
    workspaceId: string,
    projectId: string,
    input: CreateEnvironmentInput,
  ): Promise<EnvironmentItem> {
    const existing = await this.projectRepository.findByIdInWorkspace(
      workspaceId,
      projectId,
    );
    if (!existing) {
      throw new NotFoundException(projectErrorTypes().PROJECT_NOT_FOUND);
    }

    const slug = slugify(input.name) || 'environment';
    const slugExists = await this.projectRepository.environmentSlugExists(
      existing.id,
      slug,
    );
    if (slugExists) {
      throw new ConflictException(projectErrorTypes().ENVIRONMENT_SLUG_TAKEN);
    }

    const created = await this.projectRepository.createEnvironment(
      existing.id,
      input.name,
      slug,
      input.type,
    );
    return ProjectMapper.toEnvironmentItem(created);
  }
}
