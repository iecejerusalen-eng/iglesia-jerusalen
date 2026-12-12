/** Shared timing and surface tokens for the public home experience. */
export const homeMotion = {
  ease: [0.16, 1, 0.3, 1] as const,
  reveal: 0.7,
  stagger: 0.08,
  viewport: { once: true, amount: 0.2 } as const,
};

export const homeSurface = 'border border-slate-200/80 bg-white/80 shadow-[0_22px_60px_-38px_rgba(15,23,42,.55)] dark:border-white/10 dark:bg-slate-900/65 dark:shadow-[0_25px_70px_-40px_rgba(0,0,0,.8)]';
export const homeEyebrow = 'text-[11px] font-bold uppercase tracking-[0.2em] text-church-gold-emphasis';
