// Small things that need a script: the theme toggle, the clock, the top bar swap and the project carousel.
// Everything still reads without them.

// Theme. The inline script in Base.astro has already applied the saved choice before first paint.
document.querySelector('[data-theme-toggle]')?.addEventListener('click', (e) => {
  const root = document.documentElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  root.dataset.theme = next;
  localStorage.setItem('theme', next);
  (e.currentTarget as HTMLElement).setAttribute('aria-pressed', String(next === 'light'));
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f6f6f2' : '#0b0c0c');
});

// Clock: the time where Ishan is, and how far that is from the visitor.
const clock = document.querySelector<HTMLTimeElement>('[data-clock]');
if (clock) {
  const zone = clock.dataset.zone ?? 'Asia/Kolkata';
  const fmt = new Intl.DateTimeFormat('en-GB', { timeZone: zone, hour: '2-digit', minute: '2-digit', hour12: false });
  const offset = (d: Date, tz?: string) => {
    const s = d.toLocaleString('en-US', { timeZone: tz });
    return (new Date(s).getTime() - new Date(d.toLocaleString('en-US', { timeZone: 'UTC' })).getTime()) / 60000;
  };
  const tick = () => {
    const now = new Date();
    clock.textContent = fmt.format(now);
    clock.dateTime = now.toISOString();
    const diff = offset(now, zone) - offset(now);
    const h = Math.floor(Math.abs(diff) / 60), m = Math.abs(diff) % 60;
    const span = `${h ? `${h}h` : ''}${h && m ? ' ' : ''}${m ? `${m}m` : ''}`;
    const rel = diff === 0 ? 'same time as you' : `${span} ${diff > 0 ? 'ahead of' : 'behind'} you`;
    clock.closest('[data-clock-wrap]')?.setAttribute('title', `Local time for Ishan: ${rel}`);
  };
  tick();
  setInterval(tick, 10_000);
}

// Top bar: once the name scrolls away, the bar shows it instead of the location.
const who = document.querySelector('[data-identity]');
const bar = document.querySelector<HTMLElement>('[data-bar]');
if (who && bar) {
  new IntersectionObserver(([e]) => {
    bar.toggleAttribute('data-scrolled', !e.isIntersecting && e.boundingClientRect.top < 0);
  }, { rootMargin: '-48px 0px 0px 0px' }).observe(who);
} else if (bar) {
  bar.setAttribute('data-scrolled', '');
}

// Carousel: previous / next buttons and a counter over a native scroll-snap track.
for (const root of document.querySelectorAll<HTMLElement>('[data-carousel]')) {
  const track = root.querySelector<HTMLElement>('[data-track]')!;
  const slides = [...track.children] as HTMLElement[];
  const prev = root.querySelector<HTMLButtonElement>('[data-prev]')!;
  const next = root.querySelector<HTMLButtonElement>('[data-next]')!;
  const count = root.querySelector<HTMLElement>('[data-count]')!;
  // Each slide's scroll position, measured from the first slide (the track's padding is the same for all of them).
  const at = (i: number) => slides[i].offsetLeft - slides[0].offsetLeft;
  const last = slides.length - 1;
  let target = -1; // the slide a button click is heading for, until the scroll settles
  const current = () => {
    if (target >= 0) return target;
    if (track.scrollLeft >= track.scrollWidth - track.clientWidth - 2) return last; // the last slide can't reach the start edge
    let best = 0;
    slides.forEach((_, i) => { if (Math.abs(at(i) - track.scrollLeft) < Math.abs(at(best) - track.scrollLeft)) best = i; });
    return best;
  };
  const update = () => {
    const i = current();
    count.textContent = `${i + 1} / ${slides.length}`;
    prev.disabled = i === 0;
    next.disabled = i === last;
  };
  const go = (i: number) => {
    target = Math.max(0, Math.min(last, i));
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    track.scrollTo({ left: at(target), behavior: reduce ? 'auto' : 'smooth' });
    update();
  };
  let settle = 0;
  const settled = () => { target = -1; update(); };
  prev.addEventListener('click', () => go(current() - 1));
  next.addEventListener('click', () => go(current() + 1));
  track.addEventListener('scroll', () => {
    // scrollend isn't everywhere yet: treat 150 ms without a scroll event as the end
    clearTimeout(settle);
    settle = window.setTimeout(settled, 150);
    if (target < 0) requestAnimationFrame(update);
  }, { passive: true });
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(current() + 1); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); go(current() - 1); }
  });
  update();
}
