import type { ComponentProps } from 'react';
import { BUTTON_VARIANT_CLASSES } from '@/shared/constants/styles';
import { cn } from '@/shared/lib/cn';

interface ButtonProps extends ComponentProps<'button'> {
  variant?: keyof typeof BUTTON_VARIANT_CLASSES;
}

export const Button = ({
  className,
  type = 'button',
  variant = 'secondary',
  ...props
}: ButtonProps) => (
  <button
    type={type}
    className={cn('game-button', BUTTON_VARIANT_CLASSES[variant], className)}
    {...props}
  />
);
