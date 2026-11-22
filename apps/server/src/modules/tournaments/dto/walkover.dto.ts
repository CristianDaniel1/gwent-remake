import { WalkoverSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';

/** Player the host gives a match to. */
export class WalkoverDto extends createZodDto(WalkoverSchema) {}
