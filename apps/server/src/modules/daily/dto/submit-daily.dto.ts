import { SubmitDailySchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';

/** Won daily challenge body, validated with the schema shared with the frontend. */
export class SubmitDailyDto extends createZodDto(SubmitDailySchema) {}
