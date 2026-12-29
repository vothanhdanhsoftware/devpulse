import { Injectable } from '@nestjs/common';
import type { WorkspaceRole } from '@devpulse/shared-types';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  WorkspaceMemberWithUserRecord,
  WorkspaceMembershipWithCountsRecord,
  WorkspaceWithCountsRecord,
} from './workspace.types';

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

  async listForUser(
    userId: string,
  ): Promise<WorkspaceMembershipWithCountsRecord[]> {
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

  async findById(
    workspaceId: string,
  ): Promise<WorkspaceWithCountsRecord | null> {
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

  async listMembers(
    workspaceId: string,
  ): Promise<WorkspaceMemberWithUserRecord[]> {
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
}
