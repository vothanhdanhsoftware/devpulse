import { Injectable } from '@nestjs/common';
import type { WorkspaceRole } from '@devpulse/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  WorkspaceInviteRecord,
  WorkspaceMemberWithUserRecord,
  WorkspaceMembershipWithCountsRecord,
  WorkspaceWithCountsRecord,
} from './workspace.types';

const INVITE_SELECT = {
  id: true,
  workspaceId: true,
  token: true,
  role: true,
  maxUses: true,
  usedCount: true,
  expiresAt: true,
  revokedAt: true,
  createdAt: true,
  createdBy: {
    select: {
      fullName: true,
    },
  },
  workspace: {
    select: {
      id: true,
      name: true,
      slug: true,
    },
  },
} as const;

@Injectable()
export class WorkspaceRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findMemberRole(
    workspaceId: string,
    userId: string,
  ): Promise<WorkspaceRole | null> {
    const membership = await this.prisma.workspaceMember.findUnique({
      where: {
        workspaceId_userId: {
          workspaceId,
          userId,
        },
      },
      select: { role: true },
    });
    return membership?.role ?? null;
  }

  async slugExists(slug: string): Promise<boolean> {
    const existing = await this.prisma.workspace.findUnique({
      where: { slug },
      select: { id: true },
    });
    return Boolean(existing);
  }

  async listForUser(userId: string): Promise<WorkspaceMembershipWithCountsRecord[]> {
    return this.prisma.workspaceMember.findMany({
      where: { userId },
      orderBy: { createdAt: 'asc' },
      select: {
        role: true,
        workspace: {
          select: {
            id: true,
            name: true,
            slug: true,
            createdAt: true,
            _count: {
              select: {
                members: true,
                projects: true,
              },
            },
          },
        },
      },
    });
  }

  async createWithOwner(
    userId: string,
    name: string,
    slug: string,
  ): Promise<WorkspaceWithCountsRecord> {
    return this.prisma.workspace.create({
      data: {
        name,
        slug,
        members: {
          create: {
            userId,
            role: 'OWNER',
          },
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        _count: {
          select: {
            members: true,
            projects: true,
          },
        },
      },
    });
  }

  async findById(workspaceId: string): Promise<WorkspaceWithCountsRecord | null> {
    return this.prisma.workspace.findUnique({
      where: { id: workspaceId },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        _count: {
          select: {
            members: true,
            projects: true,
          },
        },
      },
    });
  }

  async updateName(
    workspaceId: string,
    name: string,
  ): Promise<WorkspaceWithCountsRecord> {
    return this.prisma.workspace.update({
      where: { id: workspaceId },
      data: { name },
      select: {
        id: true,
        name: true,
        slug: true,
        createdAt: true,
        _count: {
          select: {
            members: true,
            projects: true,
          },
        },
      },
    });
  }

  async listMembers(workspaceId: string): Promise<WorkspaceMemberWithUserRecord[]> {
    return this.prisma.workspaceMember.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'asc' },
      select: {
        id: true,
        userId: true,
        role: true,
        createdAt: true,
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    });
  }

  async findActiveUserByEmail(email: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        isActive: true,
      },
    });
    if (!user || !user.isActive) {
      return null;
    }
    return user;
  }

  async createMember(
    workspaceId: string,
    userId: string,
    role: WorkspaceRole,
  ): Promise<WorkspaceMemberWithUserRecord> {
    return this.prisma.workspaceMember.create({
      data: {
        workspaceId,
        userId,
        role,
      },
      select: {
        id: true,
        userId: true,
        role: true,
        createdAt: true,
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    });
  }

  async findMemberInWorkspace(workspaceId: string, memberId: string) {
    return this.prisma.workspaceMember.findFirst({
      where: {
        id: memberId,
        workspaceId,
      },
      select: {
        id: true,
        role: true,
      },
    });
  }

  async updateMemberRole(
    memberId: string,
    role: WorkspaceRole,
  ): Promise<WorkspaceMemberWithUserRecord> {
    return this.prisma.workspaceMember.update({
      where: { id: memberId },
      data: { role },
      select: {
        id: true,
        userId: true,
        role: true,
        createdAt: true,
        user: {
          select: {
            email: true,
            fullName: true,
          },
        },
      },
    });
  }

  async deleteMember(memberId: string): Promise<void> {
    await this.prisma.workspaceMember.delete({
      where: { id: memberId },
    });
  }

  async listInvites(workspaceId: string): Promise<WorkspaceInviteRecord[]> {
    return this.prisma.workspaceInvite.findMany({
      where: { workspaceId },
      orderBy: { createdAt: 'desc' },
      select: INVITE_SELECT,
    });
  }

  async createInvite(params: {
    workspaceId: string;
    createdById: string;
    token: string;
    role: WorkspaceRole;
    maxUses: number | null;
    expiresAt: Date;
  }): Promise<WorkspaceInviteRecord> {
    return this.prisma.workspaceInvite.create({
      data: {
        workspaceId: params.workspaceId,
        createdById: params.createdById,
        token: params.token,
        role: params.role,
        maxUses: params.maxUses,
        expiresAt: params.expiresAt,
      },
      select: INVITE_SELECT,
    });
  }

  async findInviteInWorkspace(
    workspaceId: string,
    inviteId: string,
  ): Promise<WorkspaceInviteRecord | null> {
    return this.prisma.workspaceInvite.findFirst({
      where: { id: inviteId, workspaceId },
      select: INVITE_SELECT,
    });
  }

  async revokeInvite(inviteId: string, revokedAt: Date): Promise<WorkspaceInviteRecord> {
    return this.prisma.workspaceInvite.update({
      where: { id: inviteId },
      data: { revokedAt },
      select: INVITE_SELECT,
    });
  }

  async findInviteByToken(token: string): Promise<WorkspaceInviteRecord | null> {
    return this.prisma.workspaceInvite.findUnique({
      where: { token },
      select: INVITE_SELECT,
    });
  }

  async acceptInvite(
    inviteId: string,
    workspaceId: string,
    userId: string,
    role: WorkspaceRole,
  ): Promise<{ alreadyMember: boolean; finalRole: WorkspaceRole }> {
    return this.prisma.$transaction(async (tx) => {
      const existing = await tx.workspaceMember.findUnique({
        where: {
          workspaceId_userId: {
            workspaceId,
            userId,
          },
        },
        select: { id: true, role: true },
      });

      if (existing) {
        return { alreadyMember: true, finalRole: existing.role };
      }

      await tx.workspaceMember.create({
        data: {
          workspaceId,
          userId,
          role,
        },
      });

      await tx.workspaceInvite.update({
        where: { id: inviteId },
        data: { usedCount: { increment: 1 } },
      });

      return { alreadyMember: false, finalRole: role };
    });
  }
}
