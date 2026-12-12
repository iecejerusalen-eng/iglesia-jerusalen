import { readFileSync } from 'node:fs';
import { expect, it } from 'vitest';

it('overrides the legacy featured-card spacing inside the hub only', () => {
  const css = readFileSync('src/features/apologetics/apologetics.css', 'utf8');
  // The legacy desktop selector has four class/pseudo-class components.
  // A generic three-class body rule cannot override its padding.
  expect(css).toMatch(/\.apo-hub \.apo-guide-grid>\.apo-guide-card:first-child \.apo-card-body\s*\{\s*padding:22px 22px 15px;/);
});
