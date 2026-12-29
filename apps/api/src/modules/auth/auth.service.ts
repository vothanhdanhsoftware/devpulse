import {
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import {
  authErrorTypes,
  generateSecureToken,
  generateShortHex,
  sha256Hex,
} from '@common';
import type { AuthMeResponse } from '@devpulse/shared-types';
import { parseDurationToMs, slugify } from '@devpulse/shared-utils';
import type { LoginInput, RegisterInput } from '@devpulse/shared-validation';
import { AuthMapper } from './auth.mapper';
import { AuthRepository } from './auth.repository';
import type { IssuedAuthResult, RequestClientMeta } from './auth.types';

const PASSWORD_SALT_ROUNDS = 10;
const DEFAULT_REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;

@Injectable()
export class AuthService {
  constructor(
    private readonly authRepository: AuthRepository,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async register(
    input: RegisterInput,
    meta: RequestClientMeta,
  ): Promise<IssuedAuthResult> {
    const taken = await this.authRepository.emailExists(input.email);
    if (taken) {
      throw new ConflictException(authErrorTypes().AUTH_EMAIL_ALREADY_EXISTS);
    }

    const passwordHash = await bcrypt.hash(input.password, PASSWORD_SALT_ROUNDS);
    const workspaceName = input.workspaceName?.trim() || `${input.fullName} Workspace`;
    const workspaceSlug = await this.generateUniqueWorkspaceSlug(workspaceName);

    const rawRefreshToken = generateSecureToken(48);
    const tokenHash = sha256Hex(rawRefreshToken);
    const refreshMaxAgeMs = this.getRefreshTtlMs();
    const expiresAt = new Date(Date.now() + refreshMaxAgeMs);

    const created = await this.authRepository.createAccountWithWorkspaceAndSession({
      email: input.email,
      passwordHash,
      fullName: input.fullName,
      workspaceName,
      workspaceSlug,
      tokenHash,
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    const accessToken = await this.signAccessToken(created.user.id, created.user.email);

    const session = AuthMapper.toAuthSessionResponse(accessToken, created.user, [
      { role: 'OWNER', workspace: created.workspace },
    ]);

    return {
      session,
      rawRefreshToken,
      refreshMaxAgeMs,
    };
  }

  async login(input: LoginInput, meta: RequestClientMeta): Promise<IssuedAuthResult> {
    const user = await this.authRepository.findUserForLogin(input.email);

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException(authErrorTypes().AUTH_INCORRECT);
    }

    if (!user.isActive) {
      throw new ForbiddenException(authErrorTypes().AUTH_USER_INACTIVE);
    }

    const isPasswordValid = await bcrypt.compare(input.password, user.passwordHash);
    if (!isPasswordValid) {
      throw new UnauthorizedException(authErrorTypes().AUTH_INCORRECT);
    }

    const rawRefreshToken = generateSecureToken(48);
    const tokenHash = sha256Hex(rawRefreshToken);
    const refreshMaxAgeMs = this.getRefreshTtlMs();
    const expiresAt = new Date(Date.now() + refreshMaxAgeMs);

    await this.authRepository.createRefreshToken({
      userId: user.id,
      tokenHash,
      expiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    const [accessToken, memberships] = await Promise.all([
      this.signAccessToken(user.id, user.email),
      this.authRepository.listUserWorkspaces(user.id),
    ]);

    return {
      session: AuthMapper.toAuthSessionResponse(accessToken, user, memberships),
      rawRefreshToken,
      refreshMaxAgeMs,
    };
  }

  async refresh(
    incomingRawToken: string | undefined,
    meta: RequestClientMeta,
  ): Promise<IssuedAuthResult> {
    if (!incomingRawToken) {
      throw new UnauthorizedException(authErrorTypes().AUTH_REFRESH_TOKEN_MISSING);
    }

    const incomingHash = sha256Hex(incomingRawToken);
    const storedToken = await this.authRepository.findRefreshTokenWithUser(incomingHash);

    if (!storedToken || storedToken.revokedAt || storedToken.expiresAt <= new Date()) {
      throw new UnauthorizedException(authErrorTypes().AUTH_REFRESH_TOKEN_EXPIRED);
    }

    if (!storedToken.user.isActive) {
      throw new ForbiddenException(authErrorTypes().AUTH_USER_INACTIVE);
    }

    const nextRawRefreshToken = generateSecureToken(48);
    const nextTokenHash = sha256Hex(nextRawRefreshToken);
    const refreshMaxAgeMs = this.getRefreshTtlMs();
    const nextExpiresAt = new Date(Date.now() + refreshMaxAgeMs);

    await this.authRepository.rotateRefreshToken(storedToken.id, {
      userId: storedToken.user.id,
      tokenHash: nextTokenHash,
      expiresAt: nextExpiresAt,
      userAgent: meta.userAgent,
      ipAddress: meta.ipAddress,
    });

    const [accessToken, memberships] = await Promise.all([
      this.signAccessToken(storedToken.user.id, storedToken.user.email),
      this.authRepository.listUserWorkspaces(storedToken.user.id),
    ]);

    return {
      session: AuthMapper.toAuthSessionResponse(
        accessToken,
        storedToken.user,
        memberships,
      ),
      rawRefreshToken: nextRawRefreshToken,
      refreshMaxAgeMs,
    };
  }

  async logout(incomingRawToken: string | undefined): Promise<void> {
    if (!incomingRawToken) {
      return;
    }
    const tokenHash = sha256Hex(incomingRawToken);
    await this.authRepository.revokeRefreshTokenByHash(tokenHash);
  }

  async getMe(userId: string): Promise<AuthMeResponse> {
    const user = await this.authRepository.findUserById(userId);

    if (!user || !user.isActive) {
      throw new UnauthorizedException(authErrorTypes().AUTH_USER_NOT_FOUND);
    }

    const memberships = await this.authRepository.listUserWorkspaces(user.id);
    return AuthMapper.toAuthMeResponse(user, memberships);
  }

  private async signAccessToken(userId: string, email: string): Promise<string> {
    const secret = this.configService.getOrThrow<string>('JWT_ACCESS_SECRET');
    const expiresIn = this.configService.get<string>('JWT_ACCESS_EXPIRES_IN') ?? '15m';
    return this.jwtService.signAsync({ sub: userId, email }, { secret, expiresIn });
  }

  private getRefreshTtlMs(): number {
    const raw = this.configService.get<string>('JWT_REFRESH_EXPIRES_IN');
    return parseDurationToMs(raw, DEFAULT_REFRESH_TTL_MS);
  }

  private async generateUniqueWorkspaceSlug(name: string): Promise<string> {
    const base = slugify(name) || 'workspace';
    const exists = await this.authRepository.workspaceSlugExists(base);
    if (!exists) {
      return base;
    }
    return `${base}-${generateShortHex(2)}`;
  }
}
