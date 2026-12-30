import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import {
  alertSuccessTypes,
  JwtAuthGuard,
  ok,
  WorkspaceRoleGuard,
  WorkspaceRoles,
  ZodValidationPipe,
  type AuthenticatedRequest,
} from '@common';
import {
  createAlertRuleSchema,
  createNotificationChannelSchema,
  toggleAlertRuleSchema,
  updateAlertRuleSchema,
  type CreateAlertRuleInput,
  type CreateNotificationChannelInput,
  type ToggleAlertRuleInput,
  type UpdateAlertRuleInput,
} from '@devpulse/shared-validation';
import { AlertService } from './alert.service';

@Controller('alerts')
@UseGuards(JwtAuthGuard, WorkspaceRoleGuard)
export class AlertController {
  constructor(private readonly alertService: AlertService) {}

  @Get('channels')
  async listChannels(@Req() req: AuthenticatedRequest) {
    const items = await this.alertService.listChannels(req.workspace!.workspaceId);
    return ok(items);
  }

  @Post('channels')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async createChannel(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createNotificationChannelSchema))
    body: CreateNotificationChannelInput,
  ) {
    const created = await this.alertService.createChannel(
      req.workspace!.workspaceId,
      body,
    );
    return ok(created, alertSuccessTypes().CHANNEL_CREATED);
  }

  @Post('channels/:channelId/test')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async testChannel(
    @Req() req: AuthenticatedRequest,
    @Param('channelId') channelId: string,
  ) {
    const result = await this.alertService.testChannel(
      req.workspace!.workspaceId,
      channelId,
    );
    return ok(result, alertSuccessTypes().CHANNEL_TEST_SENT);
  }

  @Delete('channels/:channelId')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async deleteChannel(
    @Req() req: AuthenticatedRequest,
    @Param('channelId') channelId: string,
  ) {
    const result = await this.alertService.deleteChannel(
      req.workspace!.workspaceId,
      channelId,
    );
    return ok(result, alertSuccessTypes().CHANNEL_DELETED);
  }

  @Get('rules')
  async listRules(@Req() req: AuthenticatedRequest) {
    const items = await this.alertService.listRules(req.workspace!.workspaceId);
    return ok(items);
  }

  @Post('rules')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async createRule(
    @Req() req: AuthenticatedRequest,
    @Body(new ZodValidationPipe(createAlertRuleSchema)) body: CreateAlertRuleInput,
  ) {
    const created = await this.alertService.createRule(req.workspace!.workspaceId, body);
    return ok(created, alertSuccessTypes().ALERT_RULE_CREATED);
  }

  @Patch('rules/:ruleId')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async updateRule(
    @Req() req: AuthenticatedRequest,
    @Param('ruleId') ruleId: string,
    @Body(new ZodValidationPipe(updateAlertRuleSchema)) body: UpdateAlertRuleInput,
  ) {
    const updated = await this.alertService.updateRule(
      req.workspace!.workspaceId,
      ruleId,
      body,
    );
    return ok(updated, alertSuccessTypes().ALERT_RULE_UPDATED);
  }

  @Patch('rules/:ruleId/toggle')
  @WorkspaceRoles('OWNER', 'ADMIN', 'MEMBER')
  async toggleRule(
    @Req() req: AuthenticatedRequest,
    @Param('ruleId') ruleId: string,
    @Body(new ZodValidationPipe(toggleAlertRuleSchema)) body: ToggleAlertRuleInput,
  ) {
    const updated = await this.alertService.toggleRule(
      req.workspace!.workspaceId,
      ruleId,
      body.isActive,
    );
    return ok(
      updated,
      body.isActive
        ? alertSuccessTypes().ALERT_RULE_RESUMED
        : alertSuccessTypes().ALERT_RULE_PAUSED,
    );
  }

  @Delete('rules/:ruleId')
  @WorkspaceRoles('OWNER', 'ADMIN')
  async deleteRule(@Req() req: AuthenticatedRequest, @Param('ruleId') ruleId: string) {
    const result = await this.alertService.deleteRule(req.workspace!.workspaceId, ruleId);
    return ok(result, alertSuccessTypes().ALERT_RULE_DELETED);
  }
}
