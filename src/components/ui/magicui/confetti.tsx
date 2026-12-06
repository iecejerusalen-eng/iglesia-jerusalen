import confetti from 'canvas-confetti';
import type { Options } from 'canvas-confetti';

/* Adapted from Magic UI (MIT). Preserve D:\COMPONENTES\PROVEEDORES\MAGIC-UI\LICENSE.md. */

/** Fire a non-blocking celebration after the caller confirms an action succeeded. */
export function fireConfetti(options: Options = {}): void {
  if (typeof window === 'undefined') return;

  try {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;

    void Promise.resolve(confetti({
      particleCount: 70,
      spread: 58,
      origin: { x: 0.5, y: 0.72 },
      ...options,
    })).catch(() => {
      // A decorative effect must never interrupt the successful action.
    });
  } catch {
    // Ignore browser, canvas, and worker failures from this optional effect.
  }
}
