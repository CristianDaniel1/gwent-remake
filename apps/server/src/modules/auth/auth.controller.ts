import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ThrottlerGuard } from '@nestjs/throttler';
import type { Profile, Session } from '@gwent/shared';
import type { Response } from 'express';
import type { Env } from '../../config/env';
import { AuthService } from './auth.service';
import { SESSION_COOKIE } from './constants/auth.constants';
import { CurrentProfile } from './decorators/current-profile.decorator';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { OptionalSessionGuard } from './guards/optional-session.guard';
import { sessionCookieOptions } from './helpers/session-cookie';
import type { SessionRequest, SignedIn } from './interfaces/auth.interfaces';

/** Accounts: create, sign in, sign out and read the signed-in player. */
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService<Env, true>,
  ) {}

  /**
   * Creates an account and signs it in (session cookie).
   *
   * @param body - Username, password and an optional profile from before accounts to keep.
   * @param response - HTTP response, to set the cookie.
   * @returns The new account.
   * @throws ConflictException - 409 when the username is taken.
   */
  @Post('register')
  @UseGuards(ThrottlerGuard)
  async register(@Body() body: RegisterDto, @Res({ passthrough: true }) response: Response) {
    const signedIn = await this.auth.register(body);
    return this.startSession(response, signedIn);
  }

  /**
   * Signs in (session cookie).
   *
   * @param body - Username and password.
   * @param response - HTTP response, to set the cookie.
   * @returns The account.
   * @throws UnauthorizedException - 401 when the username or the password is wrong.
   */
  @Post('login')
  @HttpCode(HttpStatus.OK)
  @UseGuards(ThrottlerGuard)
  async login(@Body() body: LoginDto, @Res({ passthrough: true }) response: Response) {
    const signedIn = await this.auth.login(body);
    return this.startSession(response, signedIn);
  }

  /**
   * Signs out: ends the session and clears the cookie.
   *
   * @param request - HTTP request with the session cookie.
   * @param response - HTTP response, to clear the cookie.
   */
  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  async logout(@Req() request: SessionRequest, @Res({ passthrough: true }) response: Response) {
    await this.auth.logout(request.cookies?.[SESSION_COOKIE] as string | undefined);
    response.clearCookie(SESSION_COOKIE, sessionCookieOptions(this.isSecure()));
  }

  /**
   * Tells who is signed in on this browser. A player without an account gets an empty session,
   * not an error.
   *
   * @param profile - Profile of the session, if any.
   * @returns The session, with the account when there is one.
   */
  @Get('session')
  @UseGuards(OptionalSessionGuard)
  readSession(@CurrentProfile() profile?: Profile): Session {
    return profile ? { profile } : {};
  }

  private startSession(response: Response, { profile, session }: SignedIn): Profile {
    response.cookie(
      SESSION_COOKIE,
      session.token,
      sessionCookieOptions(this.isSecure(), session.expiresAt),
    );
    return profile;
  }

  private isSecure(): boolean {
    return this.config.get('NODE_ENV', { infer: true }) === 'production';
  }
}
