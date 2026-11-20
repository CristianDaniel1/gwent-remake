import { RegisterSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';

/** Account creation body, validated with the schema shared with the frontend. */
export class RegisterDto extends createZodDto(RegisterSchema) {}
