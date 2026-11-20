import {
  Injectable,
  UnauthorizedException,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import { AuthService } from '../auth.service';
import { SESSION_COOKIE } from '../constants/auth.constants';
import type { SessionRequest } from '../interfaces/auth.interfaces';

/** Lets in only signed-in players and puts their profile on the request. */
@Injectable()
export class SessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  /**
   * Checks the session cookie.
   *
   * @param context - Request context.
   * @returns True when the session is valid.
   * @throws UnauthorizedException - 401 without a valid session.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = request.cookies?.[SESSION_COOKIE] as string | undefined;
    const profile = await this.auth.profileForToken(token);
    if (!profile) throw new UnauthorizedException('Sign in to continue');
    request.profile = profile;
    return true;
  }
}
