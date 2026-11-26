// @vitest-environment happy-dom
import { describe, it, expect, beforeEach } from 'vitest';
import { initYouTubeLite } from '../../src/scripts/youtube-lite';

function mount() {
  document.body.innerHTML =
    '<div data-yt-lite><a id="yt" href="https://www.youtube.com/watch?v=abc123XYZ_-" data-yt-id="abc123XYZ_-" data-yt-title="فيديو تركيب"><img alt="x" src="t.jpg"><span>play</span></a></div>';
  return document.getElementById('yt') as HTMLAnchorElement;
}

describe('initYouTubeLite', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('does nothing before a click', () => {
    mount();
    initYouTubeLite(document);
    expect(document.querySelectorAll('iframe').length).toBe(0);
  });

  it('swaps the link for a youtube-nocookie iframe on click and prevents navigation', () => {
    const link = mount();
    initYouTubeLite(document);
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    const frame = document.querySelector('iframe')!;
    expect(frame).toBeTruthy();
    expect(frame.getAttribute('src')).toBe('https://www.youtube-nocookie.com/embed/abc123XYZ_-?autoplay=1');
    expect(frame.getAttribute('title')).toBe('فيديو تركيب');
    expect(frame.hasAttribute('allowfullscreen')).toBe(true);
    expect(document.getElementById('yt')).toBeNull();
  });

  it('ignores ids with unsafe characters', () => {
    document.body.innerHTML =
      '<div data-yt-lite><a id="yt" href="#" data-yt-id="a&b=1" data-yt-title="t">x</a></div>';
    initYouTubeLite(document);
    document.getElementById('yt')!.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
    expect(document.querySelectorAll('iframe').length).toBe(0);
  });
});
