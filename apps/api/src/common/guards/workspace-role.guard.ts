import {
  BadRequestException,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { HTTP_HEADERS } from '@devpulse/shared-constants';
import type { WorkspaceRole } from '@devpulse/shared-types';
import { WorkspaceRepository } from '../../modules/workspace/workspace.repository';
import { commonErrorTypes, workspaceErrorTypes } from '../code-type';
import { WORKSPACE_ROLES_KEY } from '../decorators/workspace-roles.decorator';
import type { AuthenticatedRequest } from '../types/authenticated-request';

@Injectable()
export class WorkspaceRoleGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly workspaceRepository: WorkspaceRepository,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<AuthenticatedRequest>();
    const user = request.user;

    if (!user?.id) {
      throw new ForbiddenException(commonErrorTypes().UNAUTHORIZED);
    }

    const paramWorkspaceId = request.params?.workspaceId;
    const headerValue = request.headers[HTTP_HEADERS.WORKSPACE_ID];
    const headerWorkspaceId = Array.isArray(headerValue) ? headerValue[0] : headerValue;
    const workspaceId = paramWorkspaceId || headerWorkspaceId;

    if (!workspaceId) {
      throw new BadRequestException(workspaceErrorTypes().WORKSPACE_ID_REQUIRED);
    }

    const memberRole = await this.workspaceRepository.findMemberRole(
      workspaceId,
      user.id,
    );

    if (!memberRole) {
      throw new ForbiddenException(workspaceErrorTypes().WORKSPACE_ACCESS_DENIED);
    }

    const requiredRoles = this.reflector.getAllAndOverride<WorkspaceRole[] | undefined>(
      WORKSPACE_ROLES_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (
      requiredRoles &&
      requiredRoles.length > 0 &&
      !requiredRoles.includes(memberRole)
    ) {
      throw new ForbiddenException(workspaceErrorTypes().WORKSPACE_NO_PERMISSION);
    }

    request.workspace = {
      workspaceId,
      role: memberRole,
    };

    return true;
  }
}
