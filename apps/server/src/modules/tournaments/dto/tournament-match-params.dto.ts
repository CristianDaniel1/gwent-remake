import { TournamentCodeSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Tournament code and match id in the route. */
export class TournamentMatchParamsDto extends createZodDto(
  z.object({ code: TournamentCodeSchema, matchId: z.uuid() }),
) {}
