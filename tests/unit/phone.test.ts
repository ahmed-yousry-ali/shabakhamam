import { describe, it, expect } from 'vitest';
import { normalizeSaudiMobile } from '../../src/lib/phone';

describe('normalizeSaudiMobile', () => {
  it.each(['0512345678', '512345678', '+966 51 234 5678', '00966512345678', '966-512-345-678'])(
    'normalizes %s',
    (i) => expect(normalizeSaudiMobile(i)).toBe('966512345678'),
  );

  it.each(['0412345678', '05123', '201012345678', ''])('rejects %s', (i) =>
    expect(() => normalizeSaudiMobile(i)).toThrow(),
  );
});
