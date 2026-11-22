import { TournamentCodeSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';
import { z } from 'zod';

/** Tournament code in the route. */
export class TournamentParamsDto extends createZodDto(z.object({ code: TournamentCodeSchema })) {}
