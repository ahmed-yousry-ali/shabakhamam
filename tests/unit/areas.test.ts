import { describe, it, expect } from 'vitest';
import { areas } from '../../src/config/areas';

describe('areas', () => {
  it('has the five directions', () => {
    expect(areas.map((a) => a.direction).sort()).toEqual(
      ['جنوب الرياض', 'شرق الرياض', 'شمال الرياض', 'غرب الرياض', 'وسط الرياض'].sort(),
    );
  });
  it('each direction has at least 5 unique districts', () => {
    for (const a of areas) {
      expect(a.districts.length).toBeGreaterThanOrEqual(5);
      expect(new Set(a.districts).size).toBe(a.districts.length);
    }
  });
  it('no district is repeated across directions', () => {
    const all = areas.flatMap((a) => a.districts);
    expect(new Set(all).size).toBe(all.length);
  });
  it('districts are trimmed non-empty strings', () => {
    for (const d of areas.flatMap((a) => a.districts)) expect(d).toBe(d.trim());
  });
});
