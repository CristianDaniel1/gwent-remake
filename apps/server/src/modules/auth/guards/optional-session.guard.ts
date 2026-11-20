import { Injectable, type CanActivate, type ExecutionContext } from '@nestjs/common';
import { AuthService } from '../auth.service';
import { SESSION_COOKIE } from '../constants/auth.constants';
import type { SessionRequest } from '../interfaces/auth.interfaces';

/** Lets everyone in and puts the signed-in profile on the request when there is one. */
@Injectable()
export class OptionalSessionGuard implements CanActivate {
  constructor(private readonly auth: AuthService) {}

  /**
   * Reads the session cookie, if any.
   *
   * @param context - Request context.
   * @returns Always true.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const token = request.cookies?.[SESSION_COOKIE] as string | undefined;
    const profile = await this.auth.profileForToken(token);
    if (profile) request.profile = profile;
    return true;
  }
}
