import { LoginSchema } from '@gwent/shared';
import { createZodDto } from 'nestjs-zod';

/** Sign-in body, validated with the schema shared with the frontend. */
export class LoginDto extends createZodDto(LoginSchema) {}
