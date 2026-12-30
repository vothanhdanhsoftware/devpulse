import { Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import {
  CurrentUser,
  JwtAuthGuard,
  ok,
  workspaceSuccessTypes,
  type AuthenticatedUser,
} from '@common';
import { WorkspaceService } from './workspace.service';

@Controller('workspace-invites')
export class WorkspaceInviteController {
  constructor(private readonly workspaceService: WorkspaceService) {}

  @Get(':token')
  async preview(@Param('token') token: string) {
    const preview = await this.workspaceService.previewInvite(token);
    return ok(preview);
  }

  @Post(':token/accept')
  @UseGuards(JwtAuthGuard)
  async accept(@Param('token') token: string, @CurrentUser() user: AuthenticatedUser) {
    const result = await this.workspaceService.acceptInvite(token, user.id);
    return ok(result, workspaceSuccessTypes().WORKSPACE_INVITE_ACCEPTED);
  }
}
