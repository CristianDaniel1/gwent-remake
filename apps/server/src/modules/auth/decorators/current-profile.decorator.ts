import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { SessionRequest } from '../interfaces/auth.interfaces';

/** Profile the session guard put on the request (undefined without a session). */
export const CurrentProfile = createParamDecorator(
  (_: unknown, context: ExecutionContext) =>
    context.switchToHttp().getRequest<SessionRequest>().profile,
);
