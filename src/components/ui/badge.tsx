import { forwardRef, type HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

export const Badge = forwardRef<HTMLSpanElement, HTMLAttributes<HTMLSpanElement>>(
  ({ className, ...props }, ref) => (
    <span
      ref={ref}
      className={cn(
        'inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium',
        className,
      )}
      {...props}
    />
  ),
);
Badge.displayName = 'Badge';
