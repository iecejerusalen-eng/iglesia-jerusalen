/*
 * Adapted from Magic UI's Avatar Circles.
 * Copyright (c) Magic UI. Licensed under the MIT License.
 * Original license: D:/COMPONENTES/PROVEEDORES/MAGIC-UI/LICENSE.md
 */

import { cn } from '../../../lib/utils';

export interface AvatarProfile {
  imageUrl: string;
  profileUrl: string;
  name: string;
  imageAlt?: string;
}

export interface AvatarCirclesProps {
  profiles: AvatarProfile[];
  className?: string;
  additionalCount?: number;
  additionalHref?: string;
  additionalLabel?: string;
}

export function AvatarCircles({
  profiles,
  className,
  additionalCount = 0,
  additionalHref,
  additionalLabel = 'personas más',
}: AvatarCirclesProps) {
  const validProfiles = profiles.filter((profile) => profile.imageUrl.trim() && profile.profileUrl.trim() && profile.name.trim());

  return (
    <div className={cn('flex items-center -space-x-3 rtl:space-x-reverse', className)}>
      {validProfiles.map((profile) => (
        <a
          key={`${profile.profileUrl}-${profile.name}`}
          className="relative rounded-full outline-offset-2 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500"
          href={profile.profileUrl}
          aria-label={profile.name}
          title={profile.name}
        >
          <img
            className="h-10 w-10 rounded-full border-2 border-white object-cover dark:border-slate-900"
            src={profile.imageUrl}
            width={40}
            height={40}
            alt={profile.imageAlt?.trim() || profile.name}
            loading="lazy"
          />
        </a>
      ))}
      {additionalCount > 0 && (
        additionalHref ? (
          <a
            className="relative flex h-10 min-w-10 items-center justify-center rounded-full border-2 border-white bg-slate-800 px-2 text-xs font-semibold text-white outline-offset-2 hover:bg-slate-700 focus-visible:z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-yellow-500 dark:border-slate-900"
            href={additionalHref}
            aria-label={`Ver ${additionalCount} ${additionalLabel}`}
          >
            +{additionalCount}
          </a>
        ) : (
          <span className="relative flex h-10 min-w-10 items-center justify-center rounded-full border-2 border-white bg-slate-800 px-2 text-xs font-semibold text-white dark:border-slate-900" aria-label={`${additionalCount} ${additionalLabel}`}>
            +{additionalCount}
          </span>
        )
      )}
    </div>
  );
}
