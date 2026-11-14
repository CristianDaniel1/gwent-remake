import type { ComponentProps } from 'react';
import { cn } from '@/shared/lib/cn';

type ButtonProps = ComponentProps<'button'>;

export const Button = ({ className, type = 'button', ...props }: ButtonProps) => (
  <button type={type} className={cn('game-button', className)} {...props} />
);
