// @vitest-environment happy-dom
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { initWhatsAppTracking } from '../../src/scripts/analytics';

function mount() {
  document.body.innerHTML =
    '<a id="wa" href="#" data-wa data-service="balcony" data-position="hero"><span id="inner">x</span></a><p id="other">no</p>';
  return document.getElementById('wa') as HTMLAnchorElement;
}

describe('initWhatsAppTracking', () => {
  beforeEach(() => {
    window.history.replaceState({}, '', '/');
  });

  it('calls gtag with the whatsapp_click event and does not prevent default', () => {
    const link = mount();
    const gtag = vi.fn();
    initWhatsAppTracking(document, { gtag });
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    link.dispatchEvent(ev);
    expect(gtag).toHaveBeenCalledTimes(1);
    expect(gtag).toHaveBeenCalledWith('event', 'whatsapp_click', {
      service: 'balcony',
      page: '/',
      button_position: 'hero',
    });
    expect(ev.defaultPrevented).toBe(false);
  });

  it('tracks clicks on children of the link', () => {
    mount();
    const gtag = vi.fn();
    initWhatsAppTracking(document, { gtag });
    document.getElementById('inner')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(gtag).toHaveBeenCalledTimes(1);
  });

  it('ignores clicks outside [data-wa]', () => {
    mount();
    const gtag = vi.fn();
    initWhatsAppTracking(document, { gtag });
    document.getElementById('other')!.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(gtag).not.toHaveBeenCalled();
  });

  it('does not throw when gtag is undefined', () => {
    const link = mount();
    initWhatsAppTracking(document, {});
    const ev = new MouseEvent('click', { bubbles: true, cancelable: true });
    expect(() => link.dispatchEvent(ev)).not.toThrow();
    expect(ev.defaultPrevented).toBe(false);
  });

  it('picks up gtag defined after init', () => {
    const link = mount();
    const win: { gtag?: (...a: unknown[]) => void } = {};
    initWhatsAppTracking(document, win);
    const gtag = vi.fn();
    win.gtag = gtag;
    link.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    expect(gtag).toHaveBeenCalledTimes(1);
  });
});
