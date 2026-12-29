import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  apiKeySuccessTypes,
  CurrentUser,
  JwtAuthGuard,
  ok,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  ZodValidationPipe,
  type AuthenticatedRequest,
  type AuthenticatedUser,
} from '@common';
import { createApiKeySchema, type CreateApiKeyInput } from '@devpulse/shared-validation';
import { ApiKeyService } from './api-key.service';

@Controller('api-keys')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class ApiKeyController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Get()
  async list(
    @Req() req: AuthenticatedRequest,
    @Query('projectId') projectId?: string,
    @Query('environmentId') environmentId?: string,
  ) {
    const items = await this.apiKeyService.list(
      req.workspace!.workspaceId,
      projectId,
      environmentId,
    );
    return ok(items);
  }

  @Post()
  @WorkspaceRoles('OWNER', 'ADMIN')
  async create(
    @Req() req: AuthenticatedRequest,
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(createApiKeySchema)) body: CreateApiKeyInput,
  ) {
    const created = await this.apiKeyService.create(
      req.workspace!.workspaceId,
      user.id,
      body,
    );
    return ok(created, apiKeySuccessTypes().API_KEY_CREATED);
  }

  @Post(':apiKeyId/revoke')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async revoke(@Req() req: AuthenticatedRequest, @Param('apiKeyId') apiKeyId: string) {
    const revoked = await this.apiKeyService.revoke(req.workspace!.workspaceId, apiKeyId);
    return ok(revoked, apiKeySuccessTypes().API_KEY_REVOKED);
  }
}
