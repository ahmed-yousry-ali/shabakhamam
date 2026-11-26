type GtagFn = (...args: unknown[]) => void;
type GtagWindow = { gtag?: GtagFn };

/**
 * One delegated click listener on `[data-wa]` links. Reports a `whatsapp_click`
 * GA4 event when `gtag` is available; otherwise does nothing. Never prevents default.
 */
export function initWhatsAppTracking(doc: Document, win: GtagWindow): void {
  doc.addEventListener('click', (event) => {
    const target = event.target as Element | null;
    const link = target?.closest?.('[data-wa]') as HTMLElement | null;
    if (!link || typeof win.gtag !== 'function') return;
    try {
      win.gtag('event', 'whatsapp_click', {
        service: link.dataset.service,
        page: doc.defaultView?.location.pathname ?? '',
        button_position: link.dataset.position,
      });
    } catch {
      /* analytics must never break navigation */
    }
  });
}

/**
 * Injects gtag.js after the window `load` event and an idle callback,
 * so analytics never competes with rendering.
 */
export function loadGa4(id: string, doc: Document, win: Window & typeof globalThis): void {
  const inject = () => {
    const w = win as unknown as { dataLayer: unknown[]; gtag?: GtagFn };
    w.dataLayer = w.dataLayer || [];
    w.gtag = function gtag() {
      // gtag.js requires the real `arguments` object in the dataLayer
      // eslint-disable-next-line prefer-rest-params
      w.dataLayer.push(arguments);
    };
    w.gtag('js', new Date());
    w.gtag('config', id);
    const s = doc.createElement('script');
    s.async = true;
    s.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(id)}`;
    doc.head.appendChild(s);
  };
  const whenIdle = () => {
    if ('requestIdleCallback' in win) win.requestIdleCallback(inject, { timeout: 4000 });
    else win.setTimeout(inject, 2000);
  };
  if (doc.readyState === 'complete') whenIdle();
  else win.addEventListener('load', whenIdle, { once: true });
}
