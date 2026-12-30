import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import {
  authSuccessTypes,
  CurrentUser,
  generateSecureToken,
  JwtAuthGuard,
  ok,
  RateLimit,
  RateLimitGuard,
  ZodValidationPipe,
  type AuthenticatedUser,
} from '@common';
import { AUTH_COOKIE_NAMES } from '@devpulse/shared-constants';
import {
  changePasswordSchema,
  forgotPasswordSchema,
  loginSchema,
  registerSchema,
  resetPasswordSchema,
  updateProfileSchema,
  type ChangePasswordInput,
  type ForgotPasswordInput,
  type LoginInput,
  type RegisterInput,
  type ResetPasswordInput,
  type UpdateProfileInput,
} from '@devpulse/shared-validation';
import { AuthService } from './auth.service';

const GITHUB_STATE_TTL_MS = 5 * 60 * 1000;

@Controller('auth')
export class AuthController {
  constructor(
    private readonly authService: AuthService,
    private readonly configService: ConfigService,
  ) {}

  @Post('register')
  @UseGuards(RateLimitGuard)
  @RateLimit({ limit: 10, windowMs: 60_000 })
  async register(
    @Body(new ZodValidationPipe(registerSchema)) body: RegisterInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.register(body, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    this.setRefreshCookie(res, result.rawRefreshToken, result.refreshMaxAgeMs);
    return ok(result.session, authSuccessTypes().AUTH_REGISTER_SUCCESS);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RateLimitGuard)
  @RateLimit({ limit: 20, windowMs: 60_000 })
  async login(
    @Body(new ZodValidationPipe(loginSchema)) body: LoginInput,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    const result = await this.authService.login(body, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    this.setRefreshCookie(res, result.rawRefreshToken, result.refreshMaxAgeMs);
    return ok(result.session, authSuccessTypes().AUTH_LOGIN_SUCCESS);
  }

  @Get('github')
  startGithubOAuth(
    @Query('redirect') redirect: string | undefined,
    @Res() res: Response,
  ): void {
    const safeRedirect = this.sanitizeRedirect(redirect);
    const state = generateSecureToken(24);
    const cookiePayload = JSON.stringify({ state, redirect: safeRedirect });

    try {
      const authorizeUrl = this.authService.getGithubAuthorizeUrl(state);
      res.cookie(AUTH_COOKIE_NAMES.GITHUB_OAUTH_STATE, cookiePayload, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'lax',
        path: '/api/auth',
        maxAge: GITHUB_STATE_TTL_MS,
      });
      res.redirect(authorizeUrl);
    } catch {
      res.redirect(`${this.getWebBaseUrl()}/login?oauthError=github_not_configured`);
    }
  }

  @Get('github/callback')
  async handleGithubCallback(
    @Query('code') code: string | undefined,
    @Query('state') state: string | undefined,
    @Query('error') oauthError: string | undefined,
    @Req() req: Request,
    @Res() res: Response,
  ): Promise<void> {
    const webBaseUrl = this.getWebBaseUrl();
    const rawStateCookie = req.cookies?.[AUTH_COOKIE_NAMES.GITHUB_OAUTH_STATE] as
      string | undefined;

    this.clearGithubStateCookie(res);

    if (oauthError || !code || !state || !rawStateCookie) {
      res.redirect(`${webBaseUrl}/login?oauthError=github_cancelled`);
      return;
    }

    let parsedState: { state: string; redirect: string } | null = null;
    try {
      parsedState = JSON.parse(rawStateCookie) as { state: string; redirect: string };
    } catch {
      parsedState = null;
    }

    if (!parsedState || parsedState.state !== state) {
      res.redirect(`${webBaseUrl}/login?oauthError=github_invalid_state`);
      return;
    }

    try {
      const result = await this.authService.authenticateWithGithubCode(code, {
        userAgent: req.headers['user-agent'],
        ipAddress: req.ip,
      });

      this.setRefreshCookie(res, result.rawRefreshToken, result.refreshMaxAgeMs);
      const safeRedirect = this.sanitizeRedirect(parsedState.redirect);
      res.redirect(
        `${webBaseUrl}/auth/github/callback?redirect=${encodeURIComponent(safeRedirect)}`,
      );
    } catch {
      res.redirect(`${webBaseUrl}/login?oauthError=github_failed`);
    }
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  async refresh(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rawCookie = req.cookies?.[AUTH_COOKIE_NAMES.REFRESH_TOKEN] as
      string | undefined;

    const result = await this.authService.refresh(rawCookie, {
      userAgent: req.headers['user-agent'],
      ipAddress: req.ip,
    });

    this.setRefreshCookie(res, result.rawRefreshToken, result.refreshMaxAgeMs);
    return ok(result.session, authSuccessTypes().AUTH_REFRESH_SUCCESS);
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async logout(@Req() req: Request, @Res({ passthrough: true }) res: Response) {
    const rawCookie = req.cookies?.[AUTH_COOKIE_NAMES.REFRESH_TOKEN] as
      string | undefined;

    await this.authService.logout(rawCookie);
    this.clearRefreshCookie(res);
    return ok({ loggedOut: true }, authSuccessTypes().AUTH_LOGOUT_SUCCESS);
  }

  @Post('forgot-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RateLimitGuard)
  @RateLimit({ limit: 5, windowMs: 60_000 })
  async forgotPassword(
    @Body(new ZodValidationPipe(forgotPasswordSchema)) body: ForgotPasswordInput,
  ) {
    await this.authService.forgotPassword(body);
    return ok({ sent: true }, authSuccessTypes().AUTH_FORGOT_PASSWORD_SENT);
  }

  @Post('reset-password')
  @HttpCode(HttpStatus.OK)
  @UseGuards(RateLimitGuard)
  @RateLimit({ limit: 10, windowMs: 60_000 })
  async resetPassword(
    @Body(new ZodValidationPipe(resetPasswordSchema)) body: ResetPasswordInput,
  ) {
    await this.authService.resetPassword(body);
    return ok({ reset: true }, authSuccessTypes().AUTH_PASSWORD_RESET_SUCCESS);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  async getMe(@CurrentUser() user: AuthenticatedUser) {
    const data = await this.authService.getMe(user.id);
    return ok(data);
  }

  @Patch('me')
  @UseGuards(JwtAuthGuard)
  async updateProfile(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: UpdateProfileInput,
  ) {
    const updated = await this.authService.updateProfile(user.id, body);
    return ok(updated, authSuccessTypes().AUTH_PROFILE_UPDATED);
  }

  @Patch('me/password')
  @UseGuards(JwtAuthGuard)
  async changePassword(
    @CurrentUser() user: AuthenticatedUser,
    @Body(new ZodValidationPipe(changePasswordSchema)) body: ChangePasswordInput,
  ) {
    await this.authService.changePassword(user.id, body);
    return ok({ updated: true }, authSuccessTypes().AUTH_PASSWORD_UPDATED);
  }

  private getWebBaseUrl(): string {
    return (
      this.configService.get<string>('WEB_APP_URL') ?? 'http://localhost:5173'
    ).replace(/\/$/, '');
  }

  private sanitizeRedirect(raw: string | undefined): string {
    if (raw && raw.startsWith('/') && !raw.startsWith('//')) {
      return raw;
    }
    return '/dashboard';
  }

  private setRefreshCookie(res: Response, rawToken: string, maxAgeMs: number): void {
    res.cookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN, rawToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
      maxAge: maxAgeMs,
    });
  }

  private clearRefreshCookie(res: Response): void {
    res.clearCookie(AUTH_COOKIE_NAMES.REFRESH_TOKEN, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    });
  }

  private clearGithubStateCookie(res: Response): void {
    res.clearCookie(AUTH_COOKIE_NAMES.GITHUB_OAUTH_STATE, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      path: '/api/auth',
    });
  }
}
