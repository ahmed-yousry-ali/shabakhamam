// Placeholder illustrations (flat SVG drawings rasterized to PNG). They are NOT photos of real work.
// Real photos go in service frontmatter `photos` once site.photosAreReal is true (see docs/PHOTOS.md).
import type { Photo } from '../lib/gallery';
import balcony1 from '../assets/photos/balcony/illustration-1.png';
import balcony2 from '../assets/photos/balcony/illustration-2.png';
import balcony3 from '../assets/photos/balcony/illustration-3.png';
import window1 from '../assets/photos/window/illustration-1.png';
import window2 from '../assets/photos/window/illustration-2.png';
import window3 from '../assets/photos/window/illustration-3.png';
import roof1 from '../assets/photos/roof/illustration-1.png';
import roof2 from '../assets/photos/roof/illustration-2.png';
import roof3 from '../assets/photos/roof/illustration-3.png';
import homeHero from '../assets/photos/home/hero.png';

export const homeIllustration: Photo = {
  src: homeHero,
  alt: 'رسم توضيحي لمبنى عليه شبك حمام على البلكونة والنوافذ وسلك شوك على السطح',
};

export const illustrations: Record<'balcony' | 'window' | 'roof', Photo[]> = {
  balcony: [
    { src: balcony1, alt: 'رسم توضيحي لشبك حمام مركّب على بلكونة' },
    { src: balcony2, alt: 'رسم توضيحي لقرب شبك البلكونة وأماكن تثبيته على الإطار' },
    { src: balcony3, alt: 'رسم توضيحي لحمامة خارج بلكونة مغطاة بالشبك' },
  ],
  window: [
    { src: window1, alt: 'رسم توضيحي لشبك حمام مركّب على نافذة' },
    { src: window2, alt: 'رسم توضيحي لحمامة على حافة نافذة مغطاة بالشبك' },
    { src: window3, alt: 'رسم توضيحي لمقطع جانبي يوضح موضع الشبك أمام النافذة' },
  ],
  roof: [
    { src: roof1, alt: 'رسم توضيحي لسلك شوك مركّب على حافة سطح' },
    { src: roof2, alt: 'رسم توضيحي مقرّب لشريط سلك الشوك وتثبيته' },
    { src: roof3, alt: 'رسم توضيحي لسلك شوك على حافة سطح وخزان ماء' },
  ],
};
