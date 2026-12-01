// T5 · COLOR BARS: on link click, fade the page to dark, run the bars up the screen, then navigate.
// The arrival half (the new page fading in from dark) is pure CSS, switched on by the small
// inline script in each page's <head>. See t5.css for the whole picture.
//
// Traps handled:
//  - Back button: the back/forward cache restores this page exactly as left, i.e. dark.
//    'pageshow' fires on every show, including those restores, and removes the veil and bars.
//  - Navigation that never happens (blocked, failed): a 4-second safety net uncovers the page.
//  - Arrival veil: removed after it has faded. The CSS already leaves it at opacity 0,
//    so this is tidiness, not a dependency.
(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const DELAY_MS = 200, BARS_MS = 1000; // as in t5.css: bars start 200ms into the 400ms fade
  let layer = null;

  const uncover = () => { root.classList.remove('t5-leave'); layer?.forEach((el) => el.remove()); layer = null; };

  if (root.classList.contains('t5-enter')) setTimeout(() => root.classList.remove('t5-enter'), 1000);
  addEventListener('pageshow', uncover);

  document.addEventListener('click', (e) => {
    if (reduce.matches) return; // reduced motion: plain, instant navigation
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || (a.target && a.target !== '_self') || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin) return;
    if (url.pathname === location.pathname && url.search === location.search) return; // same page / in-page anchor

    e.preventDefault();
    if (root.classList.contains('t5-leave')) return; // already on its way
    // Start fetching the next page now, while the bars run, so it's ready when they've gone.
    const pre = document.createElement('link');
    pre.rel = 'prefetch'; pre.href = url.href;
    document.head.append(pre);

    const veil = document.createElement('div');
    veil.className = 't5-veil';
    const bars = document.createElement('div');
    bars.className = 't5-bars';
    bars.innerHTML = '<i></i><i></i><i></i><i></i>';
    for (const el of [veil, bars]) el.setAttribute('aria-hidden', 'true');
    layer = [veil, bars];
    document.body.append(veil, bars);

    root.classList.remove('t5-enter');
    root.classList.add('t5-leave');
    setTimeout(() => {
      try { sessionStorage.setItem('t5-covered', String(Date.now())); } catch {}
      location.href = url.href;
    }, DELAY_MS + BARS_MS);
    setTimeout(uncover, 4000);
  });
})();
