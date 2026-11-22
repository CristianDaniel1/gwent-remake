import { CreateTournamentSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';

/** New tournament: name, places, match rules and card mode. */
export class CreateTournamentDto extends createZodDto(CreateTournamentSchema) {}
