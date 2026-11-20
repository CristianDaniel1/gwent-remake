import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import cookieParser from 'cookie-parser';
import { API_PREFIX } from '../common/constants/app.constants';
import type { Env } from './env';

/**
 * Applies the HTTP settings shared by the server and the e2e tests: proxies, route prefix,
 * cookies, CORS and graceful shutdown.
 *
 * @param app - Nest application, before it starts listening.
 */
export const configureApp = (app: NestExpressApplication): void => {
  const config = app.get<ConfigService<Env, true>>(ConfigService);
  app.set('trust proxy', config.get('TRUST_PROXY', { infer: true }));
  app.setGlobalPrefix(API_PREFIX);
  app.use(cookieParser());
  app.enableCors({ origin: config.get('WEB_ORIGIN', { infer: true }), credentials: true });
  app.enableShutdownHooks();
};
