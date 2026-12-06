/*
 * Adapted from Magic UI's Hero Video Dialog.
 * Copyright (c) Magic UI. Licensed under the MIT License.
 * Original license: D:/COMPONENTES/PROVEEDORES/MAGIC-UI/LICENSE.md
 */

import { useId, useRef, useState, type MouseEvent } from 'react';
import { cn } from '../../../lib/utils';

export interface HeroVideoDialogProps {
  /** A published YouTube URL or a direct mp4/webm/ogg URL. */
  videoSrc: string;
  thumbnailSrc: string;
  title: string;
  thumbnailAlt: string;
  className?: string;
}

function getVideoSource(source: string): { kind: 'video' | 'embed'; src: string } | null {
  try {
    const url = new URL(source);
    if (url.protocol !== 'https:' && url.protocol !== 'http:') return null;

    if (/\.(mp4|webm|ogg)$/i.test(url.pathname)) {
      return { kind: 'video', src: url.href };
    }

    const host = url.hostname.toLowerCase();
    let videoId = '';
    if (host === 'youtu.be') videoId = url.pathname.split('/').filter(Boolean)[0] ?? '';
    if (host === 'youtube.com' || host === 'www.youtube.com' || host === 'm.youtube.com') {
      videoId = url.pathname === '/watch' ? url.searchParams.get('v') ?? '' : url.pathname.match(/^\/embed\/([^/]+)/)?.[1] ?? '';
    }
    if (host === 'youtube-nocookie.com' || host === 'www.youtube-nocookie.com') {
      videoId = url.pathname.match(/^\/embed\/([^/]+)/)?.[1] ?? '';
    }
    if (!/^[\w-]{6,}$/.test(videoId)) return null;
    return { kind: 'embed', src: `https://www.youtube-nocookie.com/embed/${encodeURIComponent(videoId)}?autoplay=1&rel=0` };
  } catch {
    return null;
  }
}

export function HeroVideoDialog({ videoSrc, thumbnailSrc, title, thumbnailAlt, className }: HeroVideoDialogProps) {
  const titleId = useId();
  const dialogRef = useRef<HTMLDialogElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const [isOpen, setIsOpen] = useState(false);
  const source = getVideoSource(videoSrc);

  // Invalid or missing media never produces a misleading, non-functional action.
  if (!source || !thumbnailSrc.trim() || !title.trim()) return null;

  function openDialog() {
    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
      setIsOpen(true);
    }
  }

  function closeDialog() {
    if (dialogRef.current?.open) dialogRef.current.close();
  }

  function closeOnBackdrop(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeDialog();
  }

  return (
    <div className={cn('magicui-hero-video', className)}>
      <button
        ref={triggerRef}
        className="magicui-hero-video__trigger"
        type="button"
        aria-label={`Reproducir: ${title}`}
        onClick={openDialog}
      >
        <img className="magicui-hero-video__thumbnail" src={thumbnailSrc} alt={thumbnailAlt} loading="lazy" />
        <span className="magicui-hero-video__play" aria-hidden="true">
          <svg viewBox="0 0 24 24" focusable="false"><path d="M8 5.8c0-.8.9-1.3 1.6-.9l10 6.2a1 1 0 0 1 0 1.7l-10 6.2c-.7.4-1.6-.1-1.6-.9V5.8Z" /></svg>
        </span>
      </button>

      <dialog
        ref={dialogRef}
        className="magicui-video-dialog"
        aria-labelledby={titleId}
        onClick={closeOnBackdrop}
        onCancel={() => setIsOpen(false)}
        onClose={() => {
          setIsOpen(false);
          triggerRef.current?.focus();
        }}
      >
        <section className="magicui-video-dialog__panel">
          <header className="magicui-video-dialog__header">
            <h2 id={titleId}>{title}</h2>
            <button className="magicui-video-dialog__close" type="button" aria-label="Cerrar video" onClick={closeDialog}>
              <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m6 6 12 12M18 6 6 18" /></svg>
            </button>
          </header>
          {isOpen && (
            <div className="magicui-video-dialog__media">
              {source.kind === 'video' ? (
                <video key={source.src} src={source.src} title={title} controls autoPlay playsInline />
              ) : (
                <iframe key={source.src} src={source.src} title={title} allow="autoplay; encrypted-media; picture-in-picture; web-share" allowFullScreen />
              )}
            </div>
          )}
        </section>
      </dialog>
    </div>
  );
}
