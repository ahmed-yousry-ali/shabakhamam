const SAFE_ID = /^[A-Za-z0-9_-]{6,20}$/;

/** Click-to-load YouTube: swaps the thumbnail link for a youtube-nocookie iframe. */
export function initYouTubeLite(doc: Document): void {
  doc.addEventListener('click', (e) => {
    const target = e.target as Element | null;
    const link = target?.closest?.('[data-yt-lite] a[data-yt-id]') as HTMLAnchorElement | null;
    if (!link) return;
    const id = link.dataset.ytId ?? '';
    if (!SAFE_ID.test(id)) return;
    e.preventDefault();
    const frame = doc.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`;
    frame.title = link.dataset.ytTitle ?? '';
    frame.allow = 'autoplay; encrypted-media; picture-in-picture';
    frame.setAttribute('allowfullscreen', '');
    link.replaceWith(frame);
  });
}
