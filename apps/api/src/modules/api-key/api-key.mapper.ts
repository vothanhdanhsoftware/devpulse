import type { ApiKeyItem, CreatedApiKeyResponse } from '@devpulse/shared-types';
import { maskApiKey } from '@devpulse/shared-utils';
import type { ApiKeyWithRelationsRecord } from './api-key.types';

export class ApiKeyMapper {
  static toApiKeyItem(record: ApiKeyWithRelationsRecord): ApiKeyItem {
    return {
      id: record.id,
      projectId: record.projectId,
      projectName: record.project.name,
      environmentId: record.environmentId,
      environmentName: record.environment.name,
      environmentType: record.environment.type,
      name: record.name,
      keyPrefix: record.keyPrefix,
      maskedKey: maskApiKey(record.keyPrefix, 8),
      status: record.status,
      lastUsedAt: record.lastUsedAt ? record.lastUsedAt.toISOString() : null,
      expiresAt: record.expiresAt ? record.expiresAt.toISOString() : null,
      revokedAt: record.revokedAt ? record.revokedAt.toISOString() : null,
      createdByName: record.createdBy?.fullName ?? null,
      createdAt: record.createdAt.toISOString(),
    };
  }

  static toApiKeyList(records: ApiKeyWithRelationsRecord[]): ApiKeyItem[] {
    return records.map((item) => ApiKeyMapper.toApiKeyItem(item));
  }

  static toCreatedApiKeyResponse(
    record: ApiKeyWithRelationsRecord,
    plainKey: string,
  ): CreatedApiKeyResponse {
    return {
      ...ApiKeyMapper.toApiKeyItem(record),
      plainKey,
    };
  }
}
