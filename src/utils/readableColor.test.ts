import { describe, expect, it } from 'vitest';
import { readableColor } from './readableColor';

describe('readableColor', () => {
  it('elige un color legible para fondos claros y oscuros', () => {
    expect(readableColor('#ffffff')).toBe('#000000');
    expect(readableColor('#172554')).toBe('#ffffff');
    expect(readableColor('#D97706')).toBe('#000000');
  });

  it('usa un color predeterminado cuando el valor no es hexadecimal', () => {
    expect(readableColor('transparent')).toBe('#ffffff');
  });
});
