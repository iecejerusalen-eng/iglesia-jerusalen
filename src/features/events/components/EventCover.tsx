import type { ComponentProps } from 'react';
const fallback = '/images/cuadrangular/agenda-cristal.webp';
export default function EventCover({
  url,
  ...props
}: Omit<ComponentProps<'img'>, 'src' | 'alt'> & { url?: string | null }) {
  return (
    <img
      {...props}
      alt=""
      src={url || fallback}
      onError={(e) => {
        if (e.currentTarget.getAttribute('src') !== fallback) e.currentTarget.src = fallback;
      }}
    />
  );
}
