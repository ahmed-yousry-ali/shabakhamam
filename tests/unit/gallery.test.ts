import { describe, it, expect } from 'vitest';
import { workPhotos, serviceGallery } from '../../src/lib/gallery';

const p = (n: string) => ({ src: { src: n } as never, alt: 'ألف ' + n });

describe('workPhotos (home work section)', () => {
  it('returns nothing while photos are not real', () => {
    expect(workPhotos(false, [[p('a')], [p('b')]])).toEqual([]);
  });
  it('returns the first photo of each service when real', () => {
    expect(workPhotos(true, [[p('a1'), p('a2')], [], [p('c1')]]).map((x) => x.alt)).toEqual(['ألف a1', 'ألف c1']);
  });
});

describe('serviceGallery', () => {
  const real = [p('r')];
  const ill = [p('i1'), p('i2'), p('i3')];
  it('uses illustrations with a neutral heading when not real', () => {
    const g = serviceGallery(false, real, ill);
    expect(g.photos).toBe(ill);
    expect(g.heading).toBe('كيف يبدو التركيب');
  });
  it('uses real photos with the work heading when real and present', () => {
    const g = serviceGallery(true, real, ill);
    expect(g.photos).toBe(real);
    expect(g.heading).toBe('من أعمالنا');
  });
  it('falls back to illustrations when real but no photos supplied', () => {
    const g = serviceGallery(true, [], ill);
    expect(g.photos).toBe(ill);
    expect(g.heading).toBe('كيف يبدو التركيب');
  });
});
