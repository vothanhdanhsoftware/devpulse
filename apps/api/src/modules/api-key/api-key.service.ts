import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import {
  apiKeyErrorTypes,
  generateSecureToken,
  projectErrorTypes,
  sha256Hex,
} from '@common';
import { API_KEY_PREFIX } from '@devpulse/shared-constants';
import type { ApiKeyItem, CreatedApiKeyResponse } from '@devpulse/shared-types';
import type { CreateApiKeyInput } from '@devpulse/shared-validation';
import { ApiKeyMapper } from './api-key.mapper';
import { ApiKeyRepository } from './api-key.repository';

@Injectable()
export class ApiKeyService {
  constructor(private readonly apiKeyRepository: ApiKeyRepository) {}

  async list(
    workspaceId: string,
    projectId?: string,
    environmentId?: string,
  ): Promise<ApiKeyItem[]> {
    const records = await this.apiKeyRepository.listByWorkspace(
      workspaceId,
      projectId,
      environmentId,
    );
    return ApiKeyMapper.toApiKeyList(records);
  }

  async create(
    workspaceId: string,
    createdById: string,
    input: CreateApiKeyInput,
  ): Promise<CreatedApiKeyResponse> {
    const env = await this.apiKeyRepository.findEnvironmentInWorkspace(
      workspaceId,
      input.environmentId,
    );
    if (!env) {
      throw new NotFoundException(projectErrorTypes().ENVIRONMENT_NOT_FOUND);
    }

    const plainKey = `${API_KEY_PREFIX}${generateSecureToken(24)}`;
    const keyPrefix = plainKey.slice(0, 12);
    const keyHash = sha256Hex(plainKey);
    const expiresAt = input.expiresAt ? new Date(input.expiresAt) : null;

    const created = await this.apiKeyRepository.create({
      projectId: env.projectId,
      environmentId: env.id,
      createdById,
      name: input.name,
      keyPrefix,
      keyHash,
      expiresAt,
    });

    return ApiKeyMapper.toCreatedApiKeyResponse(created, plainKey);
  }

  async revoke(workspaceId: string, apiKeyId: string): Promise<ApiKeyItem> {
    const existing = await this.apiKeyRepository.findByIdInWorkspace(
      workspaceId,
      apiKeyId,
    );
    if (!existing) {
      throw new NotFoundException(apiKeyErrorTypes().API_KEY_NOT_FOUND);
    }

    if (existing.status === 'REVOKED') {
      throw new ConflictException(apiKeyErrorTypes().API_KEY_ALREADY_REVOKED);
    }

    const revoked = await this.apiKeyRepository.revoke(existing.id);
    return ApiKeyMapper.toApiKeyItem(revoked);
  }
}
