import type { ComponentProps, ReactNode } from 'react';
import { cn } from '../lib/cn';
import { Stage } from './Stage';

interface PageLayoutProps {
  scene: NonNullable<ComponentProps<typeof Stage>['scene']>;
  shadeClassName: string;
  className?: string;
  children: ReactNode;
}

export const PageLayout = ({ scene, shadeClassName, className, children }: PageLayoutProps) => (
  <Stage scene={scene}>
    <div aria-hidden className={cn('absolute inset-0', shadeClassName)} />
    <div
      className={cn(
        'absolute inset-0 flex flex-col items-center px-[4cqw] upright:px-[1.2cqw] upright:pt-[4.2cqw]',
        className,
      )}
    >
      {children}
    </div>
  </Stage>
);
