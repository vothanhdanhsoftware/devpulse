import { Global, Module } from '@nestjs/common';
import { WorkspaceRoleGuard } from '../../common/guards/workspace-role.guard';
import { WorkspaceController } from './workspace.controller';
import { WorkspaceRepository } from './workspace.repository';
import { WorkspaceService } from './workspace.service';

@Global()
@Module({
  controllers: [WorkspaceController],
  providers: [WorkspaceRepository, WorkspaceService, WorkspaceRoleGuard],
  exports: [WorkspaceRepository, WorkspaceService, WorkspaceRoleGuard],
})
export class WorkspaceModule {}
