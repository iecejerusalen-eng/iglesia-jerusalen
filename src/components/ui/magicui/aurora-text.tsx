/*
 * Adapted from Magic UI's Aurora Text.
 * Copyright (c) Magic UI. Licensed under the MIT License.
 * Original license: D:/COMPONENTES/PROVEEDORES/MAGIC-UI/LICENSE.md
 */

import type { CSSProperties, ReactNode } from 'react';
import { cn } from '../../../lib/utils';

export interface AuroraTextProps {
  children: ReactNode;
  className?: string;
  colors?: string[];
  speed?: number;
}

export function AuroraText({ children, className, colors = ['#eab308', '#f59e0b', '#2563eb', '#60a5fa'], speed = 1 }: AuroraTextProps) {
  const safeColors = colors.filter((color) => /^#(?:[\da-f]{3}|[\da-f]{4}|[\da-f]{6}|[\da-f]{8})$/i.test(color));
  const gradientColors = safeColors.length ? safeColors : ['#eab308', '#2563eb'];
  const duration = Number.isFinite(speed) && speed > 0 ? `${Math.max(1, 10 / speed)}s` : '10s';
  const style = {
    '--magicui-aurora-gradient': `linear-gradient(120deg, ${[...gradientColors, gradientColors[0]].join(', ')})`,
    '--magicui-aurora-duration': duration,
  } as CSSProperties;

  return (
    <span className={cn('magicui-aurora-text', className)} style={style}>
      <span className="sr-only">{children}</span>
      <span className="magicui-aurora-text__paint" aria-hidden="true">{children}</span>
    </span>
  );
}
