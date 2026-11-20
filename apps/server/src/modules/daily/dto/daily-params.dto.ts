import { DailyDateSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Route parameters with the challenge day (YYYY-MM-DD). */
export class DailyParamsDto extends createZodDto(z.object({ date: DailyDateSchema })) {}
