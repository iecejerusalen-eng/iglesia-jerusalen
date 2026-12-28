import { describe, expect, it } from 'vitest';
import { donationSchema } from './donationValidation';

const valid = { name: '  Ana  ', email: 'ana@example.org', amount: '10', categoryId: '8a853daa-32f1-4ae4-ae0d-826960967c17', isAnonymous: false, privacyAccepted: true };
describe('donation validation', () => {
  it('accepts valid data and trims the donor name', () => {
    const result = donationSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe('Ana');
  });
  it('allows anonymous contributions without a name', () => {
    expect(donationSchema.safeParse({ ...valid, name: '', isAnonymous: true }).success).toBe(true);
  });
  it.each([
    { name: '' }, { email: 'invalid' }, { amount: '0' }, { amount: '100001' },
    { categoryId: 'invalid' }, { privacyAccepted: false },
  ])('rejects invalid fields: %o', (patch) => {
    expect(donationSchema.safeParse({ ...valid, ...patch }).success).toBe(false);
  });
});
