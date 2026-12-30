import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  ApiKeyAuthRecord,
  ApiKeyWithRelationsRecord,
  CreateApiKeyRecordParams,
} from './api-key.types';

const API_KEY_SELECT = {
  id: true,
  projectId: true,
  environmentId: true,
  name: true,
  keyPrefix: true,
  status: true,
  lastUsedAt: true,
  expiresAt: true,
  revokedAt: true,
  createdAt: true,
  project: {
    select: {
      name: true,
      workspaceId: true,
    },
  },
  environment: {
    select: {
      name: true,
      type: true,
    },
  },
  createdBy: {
    select: {
      fullName: true,
    },
  },
} as const;

@Injectable()
export class ApiKeyRepository {
  constructor(private readonly prisma: PrismaService) {}

  async listByWorkspace(
    workspaceId: string,
    projectId?: string,
    environmentId?: string,
  ): Promise<ApiKeyWithRelationsRecord[]> {
    return this.prisma.apiKey.findMany({
      where: {
        project: { workspaceId },
        ...(projectId ? { projectId } : {}),
        ...(environmentId ? { environmentId } : {}),
      },
      orderBy: { createdAt: 'desc' },
      select: API_KEY_SELECT,
    });
  }

  async findEnvironmentInWorkspace(workspaceId: string, environmentId: string) {
    return this.prisma.environment.findFirst({
      where: {
        id: environmentId,
        project: { workspaceId },
      },
      select: {
        id: true,
        projectId: true,
      },
    });
  }

  async create(params: CreateApiKeyRecordParams): Promise<ApiKeyWithRelationsRecord> {
    return this.prisma.apiKey.create({
      data: {
        projectId: params.projectId,
        environmentId: params.environmentId,
        createdById: params.createdById,
        name: params.name,
        keyPrefix: params.keyPrefix,
        keyHash: params.keyHash,
        expiresAt: params.expiresAt,
      },
      select: API_KEY_SELECT,
    });
  }

  async findByIdInWorkspace(
    workspaceId: string,
    apiKeyId: string,
  ): Promise<ApiKeyWithRelationsRecord | null> {
    return this.prisma.apiKey.findFirst({
      where: {
        id: apiKeyId,
        project: { workspaceId },
      },
      select: API_KEY_SELECT,
    });
  }

  async revoke(apiKeyId: string): Promise<ApiKeyWithRelationsRecord> {
    return this.prisma.apiKey.update({
      where: { id: apiKeyId },
      data: {
        status: 'REVOKED',
        revokedAt: new Date(),
      },
      select: API_KEY_SELECT,
    });
  }

  async findByKeyHash(keyHash: string): Promise<ApiKeyAuthRecord | null> {
    return this.prisma.apiKey.findUnique({
      where: { keyHash },
      select: {
        id: true,
        projectId: true,
        environmentId: true,
        status: true,
        expiresAt: true,
        project: {
          select: {
            workspaceId: true,
          },
        },
        environment: {
          select: {
            type: true,
          },
        },
      },
    });
  }

  async touchLastUsed(apiKeyId: string): Promise<void> {
    await this.prisma.apiKey.update({
      where: { id: apiKeyId },
      data: { lastUsedAt: new Date() },
    });
  }
}
