import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Optional profile that asks for the ranking, to find its own entry. */
export class LeaderboardQueryDto extends createZodDto(
  z.object({ profileId: z.uuid().optional() }),
) {}
