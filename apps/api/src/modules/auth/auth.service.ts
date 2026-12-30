import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  Logger,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import {
  authErrorTypes,
  generateSecureToken,
  generateShortHex,
  renderHtmlTemplate,
  sendTransactionalEmail,
  sha256Hex,
} from '@common';
import type { AuthMeResponse, AuthUserSummary } from '@devpulse/shared-types';
import { parseDurationToMs, slugify } from '@devpulse/shared-utils';
import type {
  ChangePasswordInput,
  ForgotPasswordInput,
  LoginInput,
  RegisterInput,
  ResetPasswordInput,
  UpdateProfileInput,
} from '@devpulse/shared-validation';
import { AuthMapper } from './auth.mapper';
import { AuthRepository } from './auth.repository';
import type {
  GithubTokenResponse,
  GithubUserEmail,
  GithubUserProfile,
  IssuedAuthResult,
  RequestClientMeta,
} from './auth.types';

const PASSWORD_SALT_ROUNDS = 10;
const DEFAULT_REFRESH_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const GITHUB_OAUTH_TIMEOUT_MS = 10_000;
const PASSWORD_RESET_TTL_MINUTES = 30;
const PASSWORD_RESET_TTL_MS = PASSWORD_RESET_TTL_MINUTES * 60 * 1000;

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);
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

  async updateProfile(
    userId: string,
    input: UpdateProfileInput,
  ): Promise<AuthUserSummary> {
    const existing = await this.authRepository.findUserById(userId);
    if (!existing || !existing.isActive) {
      throw new UnauthorizedException(authErrorTypes().AUTH_USER_NOT_FOUND);
    }

    const updated = await this.authRepository.updateUserProfile(
      userId,
      input.fullName.trim(),
    );
    return AuthMapper.toUserSummary(updated);
  }

  async changePassword(userId: string, input: ChangePasswordInput): Promise<void> {
    const existing = await this.authRepository.findUserById(userId);
    if (!existing || !existing.isActive) {
      throw new UnauthorizedException(authErrorTypes().AUTH_USER_NOT_FOUND);
    }

    if (existing.passwordHash) {
      const current = input.currentPassword ?? '';
      const valid = await bcrypt.compare(current, existing.passwordHash);
      if (!valid) {
        throw new BadRequestException(authErrorTypes().AUTH_CURRENT_PASSWORD_INCORRECT);
      }
    }

    const nextHash = await bcrypt.hash(input.newPassword, PASSWORD_SALT_ROUNDS);
    await this.authRepository.updateUserPassword(userId, nextHash);
  }

  async forgotPassword(input: ForgotPasswordInput): Promise<void> {
    const user = await this.authRepository.findUserByEmailForOAuth(input.email);
    if (!user || !user.isActive) {
      // Do not reveal whether the email exists in the system
      return;
    }

    const rawToken = generateSecureToken(32);
    const tokenHash = sha256Hex(rawToken);
    const expiresAt = new Date(Date.now() + PASSWORD_RESET_TTL_MS);

    await this.authRepository.createPasswordResetToken(user.id, tokenHash, expiresAt);

    const webBaseUrl = (
      this.configService.get<string>('WEB_APP_URL') ?? 'http://localhost:5173'
    ).replace(/\/$/, '');
    const resetUrl = `${webBaseUrl}/reset-password?token=${encodeURIComponent(rawToken)}`;

    const html = renderHtmlTemplate('reset-password.html', {
      fullName: user.fullName,
      resetUrl,
      expiresMinutes: PASSWORD_RESET_TTL_MINUTES,
      year: new Date().getFullYear(),
    });

    const sent = await sendTransactionalEmail({
      resendApiKey: this.configService.get<string>('RESEND_API_KEY'),
      from:
        this.configService.get<string>('MAIL_FROM') ??
        'DevPulse Alerts <onboarding@resend.dev>',
      to: user.email,
      subject: '[DevPulse] Yêu cầu đặt lại mật khẩu',
      html,
    });

    if (!sent && process.env.NODE_ENV !== 'production') {
      this.logger.log(`[DEV] Password reset link for ${user.email}: ${resetUrl}`);
    }
  }

  async resetPassword(input: ResetPasswordInput): Promise<void> {
    const tokenHash = sha256Hex(input.token);
    const record = await this.authRepository.findValidPasswordResetToken(tokenHash);

    if (
      !record ||
      record.usedAt ||
      record.expiresAt <= new Date() ||
      !record.user.isActive
    ) {
      throw new BadRequestException(authErrorTypes().AUTH_RESET_TOKEN_INVALID);
    }

    const nextHash = await bcrypt.hash(input.newPassword, PASSWORD_SALT_ROUNDS);
    await this.authRepository.consumePasswordResetTokenAndRevokeSessions(
      record.id,
      record.userId,
      nextHash,
    );
  }

  getGithubAuthorizeUrl(state: string): string {
    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID')?.trim();
    const callbackUrl = this.configService.get<string>('GITHUB_CALLBACK_URL')?.trim();

    if (!clientId || !callbackUrl) {
      throw new ServiceUnavailableException(authErrorTypes().AUTH_GITHUB_NOT_CONFIGURED);
    }

    const params = new URLSearchParams({
      client_id: clientId,
      redirect_uri: callbackUrl,
      scope: 'read:user user:email',
      state,
    });

    return `https://github.com/login/oauth/authorize?${params.toString()}`;
  }

  async authenticateWithGithubCode(
    code: string,
    meta: RequestClientMeta,
  ): Promise<IssuedAuthResult> {
    const clientId = this.configService.get<string>('GITHUB_CLIENT_ID')?.trim();
    const clientSecret = this.configService.get<string>('GITHUB_CLIENT_SECRET')?.trim();
    const callbackUrl = this.configService.get<string>('GITHUB_CALLBACK_URL')?.trim();

    if (!clientId || !clientSecret || !callbackUrl) {
      throw new ServiceUnavailableException(authErrorTypes().AUTH_GITHUB_NOT_CONFIGURED);
    }

    const accessTokenFromGithub = await this.exchangeGithubCode(
      code,
      clientId,
      clientSecret,
      callbackUrl,
    );

    const profile = await this.fetchGithubProfile(accessTokenFromGithub);
    const verifiedEmail = await this.resolveGithubEmail(accessTokenFromGithub, profile);

    if (!verifiedEmail) {
      throw new BadRequestException(authErrorTypes().AUTH_GITHUB_EMAIL_REQUIRED);
    }

    const githubId = String(profile.id);
    const normalizedEmail = verifiedEmail.trim().toLowerCase();
    const displayName = (profile.name?.trim() || profile.login || 'GitHub User').slice(
      0,
      100,
    );
    const avatarUrl = profile.avatar_url ?? null;

    const existingByGithub = await this.authRepository.findUserByGithubId(githubId);
    let user = existingByGithub;

    if (!user) {
      const existingByEmail =
        await this.authRepository.findUserByEmailForOAuth(normalizedEmail);
      if (existingByEmail) {
        if (!existingByEmail.isActive) {
          throw new ForbiddenException(authErrorTypes().AUTH_USER_INACTIVE);
        }
        const linked = await this.authRepository.linkGithubToUser(
          existingByEmail.id,
          githubId,
          avatarUrl,
        );
        user = { ...linked, githubId };
      }
    }

    const rawRefreshToken = generateSecureToken(48);
    const tokenHash = sha256Hex(rawRefreshToken);
    const refreshMaxAgeMs = this.getRefreshTtlMs();
    const expiresAt = new Date(Date.now() + refreshMaxAgeMs);

    if (user) {
      if (!user.isActive) {
        throw new ForbiddenException(authErrorTypes().AUTH_USER_INACTIVE);
      }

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

    const workspaceName = `${displayName} Workspace`;
    const workspaceSlug = await this.generateUniqueWorkspaceSlug(workspaceName);
    const created = await this.authRepository.createGithubAccountWithWorkspaceAndSession({
      email: normalizedEmail,
      fullName: displayName,
      githubId,
      avatarUrl,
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

  private async exchangeGithubCode(
    code: string,
    clientId: string,
    clientSecret: string,
    callbackUrl: string,
  ): Promise<string> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GITHUB_OAUTH_TIMEOUT_MS);

    try {
      const response = await fetch('https://github.com/login/oauth/access_token', {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          client_id: clientId,
          client_secret: clientSecret,
          code,
          redirect_uri: callbackUrl,
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new UnauthorizedException(authErrorTypes().AUTH_GITHUB_EXCHANGE_FAILED);
      }

      const payload = (await response.json()) as GithubTokenResponse;
      if (!payload.access_token) {
        throw new UnauthorizedException(authErrorTypes().AUTH_GITHUB_EXCHANGE_FAILED);
      }
      return payload.access_token;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException(authErrorTypes().AUTH_GITHUB_EXCHANGE_FAILED);
    } finally {
      clearTimeout(timeout);
    }
  }

  private async fetchGithubProfile(
    githubAccessToken: string,
  ): Promise<GithubUserProfile> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GITHUB_OAUTH_TIMEOUT_MS);

    try {
      const response = await fetch('https://api.github.com/user', {
        headers: {
          Authorization: `Bearer ${githubAccessToken}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'DevPulse-OAuth/1.0',
        },
        signal: controller.signal,
      });

      if (!response.ok) {
        throw new UnauthorizedException(authErrorTypes().AUTH_GITHUB_EXCHANGE_FAILED);
      }

      return (await response.json()) as GithubUserProfile;
    } catch (error) {
      if (error instanceof UnauthorizedException) {
        throw error;
      }
      throw new UnauthorizedException(authErrorTypes().AUTH_GITHUB_EXCHANGE_FAILED);
    } finally {
      clearTimeout(timeout);
    }
  }

  private async resolveGithubEmail(
    githubAccessToken: string,
    profile: GithubUserProfile,
  ): Promise<string | null> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), GITHUB_OAUTH_TIMEOUT_MS);

    try {
      const response = await fetch('https://api.github.com/user/emails', {
        headers: {
          Authorization: `Bearer ${githubAccessToken}`,
          Accept: 'application/vnd.github+json',
          'User-Agent': 'DevPulse-OAuth/1.0',
        },
        signal: controller.signal,
      });

      if (response.ok) {
        const emails = (await response.json()) as GithubUserEmail[];
        const primaryVerified = emails.find((item) => item.primary && item.verified);
        if (primaryVerified) {
          return primaryVerified.email;
        }
        const anyVerified = emails.find((item) => item.verified);
        if (anyVerified) {
          return anyVerified.email;
        }
      }
    } catch {
      // Fallback to public profile email below
    } finally {
      clearTimeout(timeout);
    }

    return profile.email ?? null;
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
