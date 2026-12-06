/*
 * Adapted from Magic UI's Animated List.
 * Copyright (c) Magic UI. Licensed under the MIT License.
 * Original license: D:/COMPONENTES/PROVEEDORES/MAGIC-UI/LICENSE.md
 */

import { Children, isValidElement, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import { cn } from '../../../lib/utils';

export interface AnimatedListItemProps {
  children: ReactNode;
  className?: string;
}

export function AnimatedListItem({ children, className }: AnimatedListItemProps) {
  const reduceMotion = useReducedMotion();
  return (
    <motion.div
      className={cn('w-full', className)}
      initial={reduceMotion ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={reduceMotion ? { duration: 0 } : { duration: 0.25, ease: 'easeOut' }}
    >
      {children}
    </motion.div>
  );
}

export interface AnimatedListProps extends ComponentPropsWithoutRef<'div'> {
  children: ReactNode;
}

/** Renders every child in its original order; items are never cycled or removed. */
export function AnimatedList({ children, className, ...props }: AnimatedListProps) {
  return (
    <div className={cn('flex w-full flex-col gap-4', className)} {...props}>
      {Children.map(children, (child, index) => {
        if (child == null || typeof child === 'boolean') return child;
        const key = isValidElement(child) ? child.key : undefined;
        return <AnimatedListItem key={key ?? index}>{child}</AnimatedListItem>;
      })}
    </div>
  );
}
