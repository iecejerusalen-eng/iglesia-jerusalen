/*
 * Adapted from Magic UI's Progressive Blur.
 * Copyright (c) Magic UI. Licensed under the MIT License.
 * Original license: D:/COMPONENTES/PROVEEDORES/MAGIC-UI/LICENSE.md
 */

import type { CSSProperties } from 'react';
import { cn } from '../../../lib/utils';

export interface ProgressiveBlurProps {
  className?: string;
  height?: string;
  position?: 'top' | 'bottom' | 'both' | 'left' | 'right';
  blurLevels?: number[];
}

export function ProgressiveBlur({
  className,
  height = '30%',
  position = 'bottom',
  blurLevels = [1, 2, 4, 8, 16, 32],
}: ProgressiveBlurProps) {
  const horizontal = position === 'left' || position === 'right';
  const layers = blurLevels.filter((level) => Number.isFinite(level) && level >= 0);
  if (!layers.length) return null;

  return (
    <div
      aria-hidden="true"
      className={cn('pointer-events-none absolute z-10', horizontal ? 'inset-y-0' : 'inset-x-0', {
        'top-0': position === 'top',
        'bottom-0': position === 'bottom',
        'inset-y-0': position === 'both',
        'left-0': position === 'left',
        'right-0': position === 'right',
      }, className)}
      style={{
        width: horizontal ? height : undefined,
        height: horizontal || position === 'both' ? '100%' : height,
      }}
    >
      {layers.map((blur, index) => {
        const start = (index / layers.length) * 100;
        const end = ((index + 1) / layers.length) * 100;
        const towardCenter = position === 'left' || position === 'top';
        const axis = horizontal ? 'right' : 'bottom';
        const gradient = position === 'both'
          ? `linear-gradient(to bottom, transparent, black 16%, black 84%, transparent)`
          : `linear-gradient(to ${axis}, ${towardCenter ? 'black' : 'transparent'} ${start}%, ${towardCenter ? 'transparent' : 'black'} ${end}%)`;
        const style: CSSProperties = {
          position: 'absolute',
          inset: 0,
          zIndex: index + 1,
          backdropFilter: `blur(${blur}px)`,
          WebkitBackdropFilter: `blur(${blur}px)`,
          maskImage: gradient,
          WebkitMaskImage: gradient,
        };
        return <span key={`${blur}-${index}`} style={style} />;
      })}
    </div>
  );
}
