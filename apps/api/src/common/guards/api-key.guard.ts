import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { HTTP_HEADERS } from '@devpulse/shared-constants';
import { ApiKeyRepository } from '../../modules/api-key/api-key.repository';
import { apiKeyErrorTypes } from '../code-type';
import type { AuthenticatedRequest } from '../types/authenticated-request';
import { sha256Hex } from '../utils/crypto.utils';

@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly apiKeyRepository: ApiKeyRepository) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const rawHeader = request.headers[HTTP_HEADERS.API_KEY];
    const plainKey = (Array.isArray(rawHeader) ? rawHeader[0] : rawHeader)?.trim();

    if (!plainKey) {
      throw new UnauthorizedException(apiKeyErrorTypes().API_KEY_MISSING);
    }

    const keyHash = sha256Hex(plainKey);
    const record = await this.apiKeyRepository.findByKeyHash(keyHash);

    if (!record) {
      throw new UnauthorizedException(apiKeyErrorTypes().API_KEY_INVALID);
    }

    if (record.status === 'REVOKED') {
      throw new UnauthorizedException(apiKeyErrorTypes().API_KEY_REVOKED);
    }

    if (record.expiresAt && record.expiresAt <= new Date()) {
      throw new UnauthorizedException(apiKeyErrorTypes().API_KEY_EXPIRED);
    }

    request.apiKey = {
      apiKeyId: record.id,
      workspaceId: record.project.workspaceId,
      projectId: record.projectId,
      environmentId: record.environmentId,
      environmentType: record.environment.type,
    };

    void this.apiKeyRepository.touchLastUsed(record.id).catch(() => undefined);

    return true;
  }
}
