// Small things that need a script: the theme toggle, the clock, the top bar swap, the project carousel, copying the
// email, reveals, counters and the screenshot viewer on project pages.
// Everything still reads without them.

const root = document.documentElement;
const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.dataset.motion === 'off';

// Theme. The inline script in Base.astro has already applied the saved choice before first paint. With motion on and the
// View Transitions API available, the new theme spreads out in a circle from the button.
document.querySelector('[data-theme-toggle]')?.addEventListener('click', (e) => {
  const btn = e.currentTarget as HTMLElement;
  const next = root.dataset.theme === 'light' ? 'dark' : 'light';
  const apply = () => {
    root.dataset.theme = next;
    localStorage.setItem('theme', next);
    btn.setAttribute('aria-pressed', String(next === 'light'));
    document.querySelector('meta[name="theme-color"]')?.setAttribute('content', next === 'light' ? '#f6f6f2' : '#0b0c0c');
  };
  if (!document.startViewTransition || reduceMotion()) return apply();
  const r = btn.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  root.classList.add('theming');
  const vt = document.startViewTransition(apply);
  vt.ready.then(() => {
    root.animate(
      { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
      { duration: 520, easing: 'cubic-bezier(0.22, 1, 0.36, 1)', pseudoElement: '::view-transition-new(root)' },
    );
  });
  vt.finished.finally(() => root.classList.remove('theming'));
});

// Motion: one switch for every animation on the site, remembered across visits. CSS pauses its own animations off
// [data-motion="off"]; the ASCII scenes listen for "motionchange".
document.querySelector('[data-motion-toggle]')?.addEventListener('click', (e) => {
  const off = root.dataset.motion !== 'off';
  if (off) root.dataset.motion = 'off'; else delete root.dataset.motion;
  localStorage.setItem('motion', off ? 'off' : 'on');
  const btn = e.currentTarget as HTMLElement;
  btn.setAttribute('aria-pressed', String(off));
  btn.setAttribute('aria-label', off ? 'Play animations' : 'Pause animations');
  document.dispatchEvent(new Event('motionchange'));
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
    slides.forEach((s, j) => s.toggleAttribute('data-active', j === i));
    count.textContent = `${i + 1} / ${slides.length}`;
    prev.disabled = i === 0;
    next.disabled = i === last;
  };
  const go = (i: number) => {
    target = Math.max(0, Math.min(last, i));
    track.scrollTo({ left: at(target), behavior: reduceMotion() ? 'auto' : 'smooth' });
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

// Copy the email address, with a tick and a short "Copied" that screen readers hear too.
for (const btn of document.querySelectorAll<HTMLButtonElement>('[data-copy]')) {
  const status = btn.parentElement?.querySelector<HTMLElement>('[data-copy-status]');
  let timer = 0;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy!);
      btn.dataset.done = '';
      if (status) status.textContent = 'Copied';
    } catch {
      if (status) status.textContent = 'Copy failed: select the address instead';
    }
    clearTimeout(timer);
    timer = window.setTimeout(() => { delete btn.dataset.done; if (status) status.textContent = ''; }, 1800);
  });
}

// Sections ease in the first time they scroll into view. Only with motion on, and only for sections that start below
// the fold, so nothing on screen at load ever blinks.
if (!reduceMotion() && 'IntersectionObserver' in window) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      e.target.classList.add('is-in');
      io.unobserve(e.target);
    }
  }, { rootMargin: '0px 0px -12% 0px' });
  for (const el of document.querySelectorAll<HTMLElement>('.reveal')) {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('is-waiting'); io.observe(el); }
  }
}

// Numbers count up from zero the first time they come into view: "2,000+" keeps its comma and its plus.
if (!reduceMotion()) {
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (!e.isIntersecting) continue;
      io.unobserve(e.target);
      const el = e.target as HTMLElement;
      const text = el.textContent ?? '';
      const m = text.match(/[\d,]+/);
      if (!m) continue;
      const end = parseInt(m[0].replace(/,/g, ''), 10);
      const t0 = performance.now();
      const dur = 900 + Math.min(600, end / 4);
      const step = (now: number) => {
        const p = Math.min(1, (now - t0) / dur);
        const v = Math.round(end * (1 - Math.pow(1 - p, 3)));
        el.textContent = text.replace(m[0], v.toLocaleString('en-US'));
        if (p < 1) requestAnimationFrame(step);
      };
      requestAnimationFrame(step);
    }
  }, { threshold: 0.6 });
  document.querySelectorAll('[data-count-up]').forEach((el) => io.observe(el));
}

// Screenshots on project pages open in a native <dialog>. The link stays a plain link to the full-size image for new
// tabs and for no script.
const dialog = document.querySelector<HTMLDialogElement>('[data-lightbox]');
if (dialog) {
  const frame = dialog.querySelector<HTMLElement>('[data-lightbox-frame]')!;
  const caption = dialog.querySelector<HTMLElement>('[data-lightbox-caption]')!;
  const full = dialog.querySelector<HTMLAnchorElement>('[data-lightbox-full]')!;
  for (const a of document.querySelectorAll<HTMLAnchorElement>('[data-zoom]')) {
    a.addEventListener('click', (e) => {
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault();
      const thumb = a.querySelector('img')!;
      const img = new Image(+(a.dataset.w ?? 0), +(a.dataset.h ?? 0));
      img.alt = thumb.alt;
      img.src = thumb.currentSrc || thumb.src; // what is already loaded, then the full size once it arrives
      const big = new Image();
      big.onload = () => { img.src = big.src; };
      big.src = a.href;
      frame.replaceChildren(img);
      caption.textContent = a.closest('figure')?.querySelector('figcaption')?.textContent ?? '';
      full.href = a.href;
      dialog.showModal();
    });
  }
  // A click outside the box (on the backdrop) or on the picture closes it; so do the close button and Escape.
  dialog.addEventListener('click', (e) => {
    const r = dialog.getBoundingClientRect();
    const outside = e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    if ((outside && e.detail > 0) || (e.target as HTMLElement).tagName === 'IMG') dialog.close();
  });
  dialog.addEventListener('close', () => frame.replaceChildren());
}
