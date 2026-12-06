import { describe, expect, it } from 'vitest';
import { isGoogleAuthUser } from './isGoogleAuthUser';

describe('isGoogleAuthUser', () => {
  it('detects the primary Google provider', () => {
    expect(isGoogleAuthUser({ app_metadata: { provider: 'google' } })).toBe(true);
  });

  it('detects a linked Google provider', () => {
    expect(isGoogleAuthUser({ app_metadata: { providers: ['email', 'google'] } })).toBe(true);
    expect(isGoogleAuthUser({ identities: [{ provider: 'google' }] })).toBe(true);
  });

  it('keeps non-Google accounts eligible for the existing prompt', () => {
    expect(isGoogleAuthUser({ app_metadata: { provider: 'email', providers: ['email'] } })).toBe(false);
    expect(isGoogleAuthUser(null)).toBe(false);
  });
});
