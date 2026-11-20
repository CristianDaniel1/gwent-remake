import {
  ForbiddenException,
  Injectable,
  type CanActivate,
  type ExecutionContext,
} from '@nestjs/common';
import type { SessionRequest } from '../interfaces/auth.interfaces';
import { SessionGuard } from './session.guard';

/** Lets in only the signed-in owner of the profile in the route (`:profileId`). */
@Injectable()
export class ProfileOwnerGuard implements CanActivate {
  constructor(private readonly session: SessionGuard) {}

  /**
   * Checks the session and that the route's profile is the signed-in one.
   *
   * @param context - Request context.
   * @returns True for the owner.
   * @throws UnauthorizedException - 401 without a valid session.
   * @throws ForbiddenException - 403 for someone else's profile.
   */
  async canActivate(context: ExecutionContext): Promise<boolean> {
    await this.session.canActivate(context);
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const routeProfile = String(request.params.profileId ?? '').toLowerCase();
    if (routeProfile !== request.profile?.id.toLowerCase()) {
      throw new ForbiddenException('This profile belongs to another player');
    }
    return true;
  }
}
