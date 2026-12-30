import { Injectable } from '@nestjs/common';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import type {
  CreateGithubAccountParams,
  CreateRefreshTokenParams,
  CreateRegisteredAccountParams,
  WorkspaceMembershipRecord,
} from './auth.types';

@Injectable()
export class AuthRepository {
  constructor(private readonly prisma: PrismaService) {}

  async emailExists(email: string): Promise<boolean> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { id: true },
    });
    return Boolean(user);
  }

  async findUserForLogin(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        passwordHash: true,
        isActive: true,
      },
    });
  }

  async findUserByGithubId(githubId: string) {
    return this.prisma.user.findUnique({
      where: { githubId },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        githubId: true,
        isActive: true,
      },
    });
  }

  async findUserByEmailForOAuth(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        githubId: true,
        isActive: true,
      },
    });
  }

  async linkGithubToUser(userId: string, githubId: string, avatarUrl: string | null) {
    return this.prisma.user.update({
      where: { id: userId },
      data: {
        githubId,
        ...(avatarUrl ? { avatarUrl } : {}),
      },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        isActive: true,
      },
    });
  }

  async findUserById(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        githubId: true,
        passwordHash: true,
        createdAt: true,
        isActive: true,
      },
    });
  }

  async updateUserProfile(userId: string, fullName: string) {
    return this.prisma.user.update({
      where: { id: userId },
      data: { fullName },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        githubId: true,
        passwordHash: true,
        createdAt: true,
        isActive: true,
      },
    });
  }

  async updateUserPassword(userId: string, passwordHash: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash },
    });
  }

  async createPasswordResetToken(
    userId: string,
    tokenHash: string,
    expiresAt: Date,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.passwordResetToken.updateMany({
        where: { userId, usedAt: null },
        data: { usedAt: new Date() },
      }),
      this.prisma.passwordResetToken.create({
        data: {
          userId,
          tokenHash,
          expiresAt,
        },
      }),
    ]);
  }

  async findValidPasswordResetToken(tokenHash: string) {
    return this.prisma.passwordResetToken.findUnique({
      where: { tokenHash },
      select: {
        id: true,
        userId: true,
        expiresAt: true,
        usedAt: true,
        user: {
          select: {
            id: true,
            isActive: true,
          },
        },
      },
    });
  }

  async consumePasswordResetTokenAndRevokeSessions(
    tokenId: string,
    userId: string,
    nextPasswordHash: string,
  ): Promise<void> {
    const now = new Date();
    await this.prisma.$transaction([
      this.prisma.user.update({
        where: { id: userId },
        data: { passwordHash: nextPasswordHash },
      }),
      this.prisma.passwordResetToken.update({
        where: { id: tokenId },
        data: { usedAt: now },
      }),
      this.prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: now },
      }),
    ]);
  }

  async workspaceSlugExists(slug: string): Promise<boolean> {
    const existing = await this.prisma.workspace.findUnique({
      where: { slug },
      select: { id: true },
    });
    return Boolean(existing);
  }

  async createAccountWithWorkspaceAndSession(params: CreateRegisteredAccountParams) {
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.create({
        data: {
          email: params.email,
          passwordHash: params.passwordHash,
          fullName: params.fullName,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          avatarUrl: true,
        },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: params.workspaceName,
          slug: params.workspaceSlug,
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
            },
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
        },
      });

      await tx.refreshToken.create({
        data: {
          userId: user.id,
          tokenHash: params.tokenHash,
          expiresAt: params.expiresAt,
          userAgent: params.userAgent,
          ipAddress: params.ipAddress,
        },
      });

      return { user, workspace };
    });
  }

  async createGithubAccountWithWorkspaceAndSession(params: CreateGithubAccountParams) {
    return this.prisma.$transaction(async (tx: Prisma.TransactionClient) => {
      const user = await tx.user.create({
        data: {
          email: params.email,
          fullName: params.fullName,
          githubId: params.githubId,
          avatarUrl: params.avatarUrl,
        },
        select: {
          id: true,
          email: true,
          fullName: true,
          avatarUrl: true,
        },
      });

      const workspace = await tx.workspace.create({
        data: {
          name: params.workspaceName,
          slug: params.workspaceSlug,
          members: {
            create: {
              userId: user.id,
              role: 'OWNER',
            },
          },
        },
        select: {
          id: true,
          name: true,
          slug: true,
          createdAt: true,
        },
      });

      await tx.refreshToken.create({
        data: {
          userId: user.id,
          tokenHash: params.tokenHash,
          expiresAt: params.expiresAt,
          userAgent: params.userAgent,
          ipAddress: params.ipAddress,
        },
      });

      return { user, workspace };
    });
  }

  async createRefreshToken(params: CreateRefreshTokenParams): Promise<void> {
    await this.prisma.refreshToken.create({
      data: {
        userId: params.userId,
        tokenHash: params.tokenHash,
        expiresAt: params.expiresAt,
        userAgent: params.userAgent,
        ipAddress: params.ipAddress,
      },
    });
  }

  async findRefreshTokenWithUser(tokenHash: string) {
    return this.prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
            avatarUrl: true,
            isActive: true,
          },
        },
      },
    });
  }

  async rotateRefreshToken(
    oldTokenId: string,
    nextToken: CreateRefreshTokenParams,
  ): Promise<void> {
    await this.prisma.$transaction([
      this.prisma.refreshToken.update({
        where: { id: oldTokenId },
        data: { revokedAt: new Date() },
      }),
      this.prisma.refreshToken.create({
        data: {
          userId: nextToken.userId,
          tokenHash: nextToken.tokenHash,
          expiresAt: nextToken.expiresAt,
          userAgent: nextToken.userAgent,
          ipAddress: nextToken.ipAddress,
        },
      }),
    ]);
  }

  async revokeRefreshTokenByHash(tokenHash: string): Promise<void> {
    await this.prisma.refreshToken.updateMany({
      where: {
        tokenHash,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  async listUserWorkspaces(userId: string): Promise<WorkspaceMembershipRecord[]> {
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
          },
        },
      },
    });
  }
}
