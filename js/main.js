/* ===== 00-core.js ===== */
;(() => {
/* Core: shared helpers for every section. Exposes window.AH. No section-specific code here. */
const WA = '923254786313';
const doc = document.documentElement;
doc.classList.add('js');
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hasGsap = !!(window.gsap && window.ScrollTrigger);
if (hasGsap) gsap.registerPlugin(ScrollTrigger);
const waUrl = msg => `https://wa.me/${WA}?text=${encodeURIComponent(msg)}`;
window.AH = { WA, waUrl, reduce, hasGsap, isPhone: () => innerWidth < 768 };

// WhatsApp links: data-wa="message" -> prefilled wa.me link (new tab)
const wireWa = root => root.querySelectorAll('[data-wa]').forEach(a => { a.href = waUrl(a.dataset.wa); a.target = '_blank'; a.rel = 'noopener'; });
wireWa(document);
AH.wireWa = wireWa;

// Phone top bar: COD line and WhatsApp number take turns
const rot = document.querySelector('.topbar__rot');
if (rot && !reduce) { let k = 0; const items = [...rot.children]; setInterval(() => { items[k].classList.remove('on'); k = (k + 1) % items.length; items[k].classList.add('on'); }, 3800); }

// Mobile menu
const menuBtn = document.querySelector('.menu-btn'), menu = document.getElementById('menu');
if (menuBtn) {
  const setMenu = open => { menu.hidden = !open; menuBtn.setAttribute('aria-expanded', open); menuBtn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menuBtn.querySelector('use').setAttribute('href', `assets/icons.svg#i-${open ? 'cross' : 'menu-burger'}`); };
  menuBtn.addEventListener('click', () => setMenu(menu.hidden));
  menu.addEventListener('click', e => { if (e.target.closest('a')) setMenu(false); });
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menu.hidden) { setMenu(false); menuBtn.focus(); } });
}

// Header gets a shadow once the page scrolls
const hdr = document.querySelector('.hdr');
addEventListener('scroll', () => hdr.classList.toggle('is-scrolled', scrollY > 8), { passive: true });

// Toast
const toast = document.querySelector('[data-toast]');
let tt;
const say = msg => { toast.textContent = msg; toast.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => toast.classList.remove('show'), 2200); };
AH.say = say;

// Buy now (mock checkout for the draft): [data-buy="Product name|1,499"] opens the checkout sheet
const co = document.querySelector('[data-checkout]');
const money = n => `Rs ${n.toLocaleString('en-US')}`;
document.addEventListener('click', e => {
  const b = e.target.closest('[data-buy]'); if (!b || !co) return;
  const [name, price] = b.dataset.buy.split('|'), p = +price.replace(/,/g, '');
  co.querySelector('[data-co-name]').textContent = name;
  co.querySelector('[data-co-price]').textContent = money(p);
  co.querySelector('[data-co-total]').textContent = money(p + 199);
  co.querySelector('[data-co-wa]').href = waUrl(`Assalam o Alaikum, I want to order: ${name}, Rs ${price}. Cash on Delivery.`);
  co.querySelector('[data-co-wa]').target = '_blank';
  co.showModal();
});
if (co) {
  co.addEventListener('click', e => { if (e.target === co || e.target.closest('[data-close]')) co.close(); });
  co.querySelector('[data-co-go]').addEventListener('click', () => { co.close(); say('Draft preview: the live store opens checkout here'); });
}

// Swipe rows: [data-swipe] > .swipe__track + [data-prev] [data-next]
document.querySelectorAll('[data-swipe]').forEach(s => {
  const t = s.querySelector('.swipe__track'), prev = s.querySelector('[data-prev]'), next = s.querySelector('[data-next]');
  if (!t || !prev || !next) return;
  const step = () => { const c = t.children[0]; return c.getBoundingClientRect().width + parseFloat(getComputedStyle(t).columnGap || getComputedStyle(t).gap || 16); };
  const upd = () => { prev.disabled = t.scrollLeft < 4; next.disabled = t.scrollLeft + t.clientWidth > t.scrollWidth - 4; };
  prev.addEventListener('click', () => t.scrollBy({ left: -step(), behavior: reduce ? 'auto' : 'smooth' }));
  next.addEventListener('click', () => t.scrollBy({ left: step(), behavior: reduce ? 'auto' : 'smooth' }));
  t.addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
});

// Reveal: [data-rv] fades up when 15% visible (once)
// Cards inside a sideways row (packs on phone) reveal together with their row, so the cards off to the right never lag behind
const ROW = '.packs__track, .rt__track, .swipe__track';
const rv = new IntersectionObserver(es => es.forEach(e => { if (!e.isIntersecting) return; const t = e.target; (t.matches(ROW) ? t.querySelectorAll('[data-rv]') : [t]).forEach(x => x.classList.add('in')); rv.unobserve(t); }), { threshold: .15 });
const rows = new Set();
document.querySelectorAll('[data-rv]').forEach(el => { const row = el.parentElement.closest(ROW); if (row) rows.add(row); else rv.observe(el); });
rows.forEach(r => rv.observe(r));

// Sticky order bar (phone) + floating WhatsApp (desktop) after the hero order button, hidden over the final CTA and footer
const anchor = document.querySelector('[data-sticky-anchor]'), sticky = document.querySelector('[data-sticky]'), fab = document.querySelector('[data-fab]');
let pastHero = false; const hideOver = new Set();
const updBar = () => { const on = pastHero && hideOver.size === 0; sticky.classList.toggle('show', on); fab.classList.toggle('show', on); sticky.setAttribute('aria-hidden', !on); sticky.querySelectorAll('a, button').forEach(x => x.tabIndex = on ? 0 : -1); sticky.toggleAttribute('inert', !on); fab.tabIndex = on ? 0 : -1; fab.setAttribute('aria-hidden', !on); };
if (anchor) new IntersectionObserver(([e]) => { pastHero = !e.isIntersecting && e.boundingClientRect.top < 0; updBar(); }).observe(anchor);
document.querySelectorAll('[data-hide-bar], .ftr').forEach(el => new IntersectionObserver(([e]) => { e.isIntersecting ? hideOver.add(el) : hideOver.delete(el); updBar(); }).observe(el));

// Lightbox: any [data-shot="img url"] opens it
const lb = document.querySelector('[data-lightbox]');
document.addEventListener('click', e => { const b = e.target.closest('[data-shot]'); if (!b) return; lb.querySelector('img').src = b.dataset.shot; lb.showModal(); });
lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('[data-close]')) lb.close(); });

// Urdu font only when the footer gets near
const dua = document.querySelector('.dua');
if (dua) new IntersectionObserver(([e], o) => { if (e.isIntersecting) { dua.classList.add('ready'); o.disconnect(); } }, { rootMargin: '600px' }).observe(dua);

// Refresh ScrollTrigger once images and fonts settle
if (hasGsap) addEventListener('load', () => ScrollTrigger.refresh());

})();

/* ===== 02-hero.js ===== */
;(() => {
/* Hero: load sequence (words rise, then "roots." paints in oil colour), pointer depth on desktop, gentle scroll-out */
const hero = document.querySelector('.hero');
if (hero) {
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  setTimeout(() => hero.classList.add('is-painted'), AH.reduce ? 0 : 950);
  const img = hero.querySelector('.hero__bg img'), chip = hero.querySelector('.hero__chip');
  if (!AH.reduce && matchMedia('(hover: hover) and (min-width: 1024px)').matches) {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    hero.addEventListener('pointermove', e => { const r = hero.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width - .5; ty = (e.clientY - r.top) / r.height - .5; if (!raf) raf = requestAnimationFrame(tick); });
    hero.addEventListener('pointerleave', () => { tx = 0; ty = 0; if (!raf) raf = requestAnimationFrame(tick); });
    function tick() {
      cx += (tx - cx) * .08; cy += (ty - cy) * .08;
      img.style.transform = `scale(1.04) translate(${cx * -10}px, ${cy * -8}px)`;
      if (chip) chip.style.translate = `${cx * 18}px ${cy * 14}px`;
      raf = Math.abs(tx - cx) + Math.abs(ty - cy) > .001 ? requestAnimationFrame(tick) : 0;
    }
    img.style.transform = 'scale(1.04)';
  }
}

})();

/* ===== 03-band.js ===== */
;(() => {
/* Trust band: glides slowly, scroll speeds it up, scrolling up turns it around, hover slows it to a stop */
const track = document.querySelector('[data-band]');
if (track && !AH.reduce) {
  const set = track.querySelector('.band__set');
  for (let i = 0; i < 2; i++) { const c = set.cloneNode(true); c.setAttribute('aria-hidden', 'true'); track.appendChild(c); }
  let x = 0, dir = 1, boost = 0, hoverK = 1, hoverTarget = 1, last = scrollY, w = set.getBoundingClientRect().width, prev = performance.now();
  addEventListener('resize', () => { w = set.getBoundingClientRect().width; });
  addEventListener('scroll', () => { const d = scrollY - last; last = scrollY; if (Math.abs(d) > 1) { dir = d > 0 ? 1 : -1; boost = Math.min(boost + Math.abs(d) * .06, 6); } }, { passive: true });
  track.addEventListener('mouseenter', () => hoverTarget = 0); track.addEventListener('mouseleave', () => hoverTarget = 1);
  let visible = true; new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(track);
  const tick = now => {
    const dt = Math.min(now - prev, 50) / 16.67; prev = now;
    hoverK += (hoverTarget - hoverK) * .06; boost *= .94;
    if (visible) {
      x -= dir * (0.55 + boost) * hoverK * dt;
      if (x <= -w) x += w; if (x > 0) x -= w;
      track.style.transform = `translate3d(${x}px,0,0)`;
    }
    requestAnimationFrame(tick);
  };
  requestAnimationFrame(tick);
}

})();

/* ===== 04-journey.js ===== */
;(() => {
/* 4. What it does: pinned scroll story (helper A).
   The sticky pin stays on screen while the tall track scrolls past. Scroll position decides everything,
   so it reverses cleanly. Live mode (GSAP, motion ok): scrubbed crossfade + slow push-in + text slide + tint.
   Simple mode (no GSAP or reduced motion): the same chapters switch by scroll position, no movement. */
const jy = document.querySelector('.jy');
if (jy) {
  const track = jy.querySelector('.jy__track'), panel = jy.querySelector('.jy__panel');
  const imgs = [...jy.querySelectorAll('.jy__img')], chs = [...jy.querySelectorAll('.jy__ch')];
  const segs = [...jy.querySelectorAll('.jy__seg')], fills = segs.map(s => s.querySelector('b'));
  const N = chs.length, live = AH.hasGsap && !AH.reduce;
  let cur = -1;

  const setIdx = i => {
    if (i === cur) return; cur = i;
    segs.forEach((s, j) => { s.classList.toggle('is-on', j === i); s.setAttribute('aria-current', j === i ? 'step' : 'false'); });
    chs.forEach((c, j) => c.classList.toggle('is-on', j === i));
    imgs.forEach((m, j) => m.classList.toggle('is-on', j === i));
    if (!live) panel.dataset.ch = i;
  };
  const idxOf = p => Math.min(N - 1, Math.max(0, Math.floor(p * N)));

  // scroll range of the track (pin top reaches viewport top -> track bottom reaches viewport bottom)
  const range = () => { const top = track.getBoundingClientRect().top + scrollY; return { top, len: Math.max(1, track.offsetHeight - innerHeight) }; };

  // rail buttons jump to the middle of a chapter (first and last: just inside the ends)
  const go = i => {
    i = Math.max(0, Math.min(N - 1, i));
    const r = range(), at = i === 0 ? .02 : i === N - 1 ? .97 : (i + .5) / N;
    scrollTo({ top: r.top + r.len * at, behavior: AH.reduce ? 'auto' : 'smooth' });
  };
  segs.forEach(s => s.addEventListener('click', () => go(+s.dataset.go)));

  // swipe on the photo moves one chapter (touch screens)
  const stage = jy.querySelector('.jy__stage'); let sx = 0, sy = 0;
  stage.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  stage.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.4) go(cur + (dx < 0 ? 1 : -1));
  }, { passive: true });

  if (live) {
    // read the three tints from CSS (tokens), then GSAP tweens between them
    const tok = n => getComputedStyle(document.documentElement).getPropertyValue(n).trim();
    const rgb = h => { h = h.replace('#', ''); return [0, 2, 4].map(k => parseInt(h.substr(k, 2), 16)); };
    const mix = (a, b, w) => { const A = rgb(a), B = rgb(b); return `rgb(${A.map((v, k) => Math.round(v * w + B[k] * (1 - w))).join(',')})`; };
    const tints = [tok('--sage'), tok('--sage-2'), mix(tok('--amber-soft'), tok('--paper'), .55)];   // same as the CSS data-ch tints
    jy.classList.add('jy--live');
    gsap.set(panel, { backgroundColor: tints[0] });
    gsap.set(imgs.slice(1), { autoAlpha: 0 });
    gsap.set(chs.slice(1), { autoAlpha: 0, y: 26 });

    // timeline is N units long; chapter i holds around unit i..i+1, changes happen around each whole unit
    const tl = gsap.timeline({
      defaults: { ease: 'none' },
      scrollTrigger: { trigger: track, start: 'top top', end: 'bottom bottom', scrub: .6, invalidateOnRefresh: true, onUpdate: s => setIdx(idxOf(s.progress * .9999)) }
    });
    imgs.forEach((m, i) => {
      const from = Math.max(0, i - .2), to = Math.min(N, i + 1.2);
      tl.fromTo(m, { scale: 1.12 }, { scale: 1, duration: to - from }, from);          // slow push-in while it is on screen
      if (i) tl.to(m, { autoAlpha: 1, duration: .4, ease: 'power1.inOut' }, i - .2);    // crossfade over the one below
    });
    chs.forEach((c, i) => {
      if (!i) return;
      tl.to(chs[i - 1], { autoAlpha: 0, y: -26, duration: .2, ease: 'power1.in' }, i - .2);
      tl.fromTo(c, { autoAlpha: 0, y: 26 }, { autoAlpha: 1, y: 0, duration: .2, ease: 'power1.out' }, i);
      tl.to(panel, { backgroundColor: tints[i], duration: .4, ease: 'power1.inOut' }, i - .2);
    });
    fills.forEach((f, i) => tl.fromTo(f, { scaleX: 0 }, { scaleX: 1, duration: 1 }, i));
    setIdx(0);
  } else {
    jy.classList.add('jy--simple');
    const upd = () => {
      const r = range(), p = Math.min(1, Math.max(0, (scrollY - r.top) / r.len));
      setIdx(idxOf(p * .9999));
      fills.forEach((f, i) => { f.style.transform = `scaleX(${Math.min(1, Math.max(0, p * N - i))})`; });
    };
    addEventListener('scroll', upd, { passive: true }); addEventListener('resize', upd); upd();
  }
}

})();

/* ===== 05-packs.js ===== */
;(() => {
/* Packs: phone pill tabs scroll the track, swiping moves the pill */
const sec = document.getElementById('packs');
const track = sec && sec.querySelector('[data-track]'), tabs = sec ? [...sec.querySelectorAll('[data-tab]')] : [], pill = sec && sec.querySelector('.tabs__pill');
if (track && tabs.length) {
  const pad = () => parseFloat(getComputedStyle(track).paddingLeft);
  const setTab = i => { tabs.forEach((t, k) => t.setAttribute('aria-selected', k === i)); pill.style.transform = `translateX(${i * 100}%)`; };
  let lock = 0;
  tabs.forEach((t, i) => t.addEventListener('click', () => {
    clearTimeout(lock); lock = setTimeout(() => lock = 0, 700);
    track.scrollTo({ left: track.children[i].offsetLeft - track.offsetLeft - pad(), behavior: AH.reduce ? 'auto' : 'smooth' });
    setTab(i);
  }));
  let raf;
  track.addEventListener('scroll', () => {
    if (lock) return;
    cancelAnimationFrame(raf);
    raf = requestAnimationFrame(() => {
      let best = 0, d = Infinity;
      [...track.children].forEach((c, i) => { const dd = Math.abs(c.offsetLeft - track.offsetLeft - pad() - track.scrollLeft); if (dd < d) { d = dd; best = i; } });
      setTab(best);
    });
  }, { passive: true });
}

})();

/* ===== 06-inside.js ===== */
;(() => {
/* Signature: the 12 herbs light up in his fixed order once the list is fully in view.
   Each herb also lights its spot on the flat-lay photo. Resets when scrolled back out below, so it replays the same way. */
const seq = document.querySelector('[data-seq]');
if (seq) {
  const lis = [...seq.querySelectorAll('li')], n = seq.querySelector('[data-seq-n]');
  const spots = [...document.querySelectorAll('.inside__spot')];
  let timer = null, i = 0;
  const show = k => {
    k = Math.min(k, lis.length);
    seq.classList.toggle('done', k >= lis.length);
    lis.forEach((li, j) => li.classList.toggle('on', j < k));
    spots.forEach((s, j) => { s.classList.toggle('on', j < k); s.classList.toggle('now', j === k - 1); });
    n.textContent = k;
  };
  const play = () => { if (i >= lis.length) { show(lis.length); return; } if (timer) return; if (AH.reduce) { i = lis.length; show(i); return; } timer = setInterval(() => { i++; show(i); if (i >= lis.length) { clearInterval(timer); timer = null; setTimeout(() => spots.forEach(s => s.classList.remove('now')), 600); } }, 240); };
  const reset = () => { clearInterval(timer); timer = null; i = 0; show(0); };
  new IntersectionObserver(([e]) => {
    if (e.intersectionRatio >= .85) play();
    else if (!e.isIntersecting && e.boundingClientRect.top > 0) reset();
  }, { threshold: [0, .85] }).observe(seq.querySelector('.seq__list'));
  // hovering or focusing a herb name highlights its spot
  lis.forEach((li, j) => {
    const on = () => spots[j] && spots[j].classList.add('hover'), off = () => spots[j] && spots[j].classList.remove('hover');
    li.addEventListener('mouseenter', on); li.addEventListener('mouseleave', off);
  });
}

})();

/* ===== 06b-video.js ===== */
;(() => {
/* How it's made: the YouTube Short plays in a window on the page (the live site sends people away to YouTube).
   The player loads only on click (no YouTube weight on page load) and is removed on close so the sound stops. */
const vid = document.querySelector('[data-vid]');
if (vid) {
  const frame = vid.querySelector('[data-vid-frame]');
  document.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => {
    frame.innerHTML = '<iframe src="https://www.youtube-nocookie.com/embed/' + b.dataset.video + '?autoplay=1&playsinline=1&rel=0&modestbranding=1" title="How Attari Herbal Oil is made" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>';
    vid.showModal();
  }));
  vid.addEventListener('click', e => { if (e.target === vid || e.target.closest('[data-close]')) vid.close(); });
  vid.addEventListener('close', () => { frame.innerHTML = ''; });
}

})();

/* ===== 07-routine.js ===== */
;(() => {
/* 7. How to use it (helper A).
   A line draws from step 1 to step 3 as you scroll; each step (number, photo curtain, text) reveals when the line reaches it.
   All state comes from scroll position, so scrolling back hides them again in reverse. Photos get a gentle parallax.
   Reduced motion or no GSAP: everything shown, line full. */
const rt = document.querySelector('[data-rt]');
if (rt) {
  const steps = [...rt.querySelectorAll('.rt__step')], nums = steps.map(s => s.querySelector('.rt__num'));
  const line = rt.querySelector('.rt__line'), last = steps.length - 1;

  // put the line from the centre of the first number to the centre of the last (horizontal on desktop, vertical on phone)
  const place = () => {
    const f = rt.getBoundingClientRect(), a = nums[0].getBoundingClientRect(), z = nums[last].getBoundingClientRect();
    const ax = a.left + a.width / 2 - f.left, ay = a.top + a.height / 2 - f.top, zx = z.left + z.width / 2 - f.left, zy = z.top + z.height / 2 - f.top;
    const v = Math.abs(zx - ax) < 2;
    line.classList.toggle('is-v', v);
    Object.assign(line.style, v ? { left: ax - 1 + 'px', top: ay + 'px', width: '2px', height: zy - ay + 'px' } : { left: ax + 'px', top: ay - 1 + 'px', width: zx - ax + 'px', height: '2px' });
  };
  place();
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(rt); else addEventListener('resize', place);

  if (AH.hasGsap && !AH.reduce) {
    rt.closest('.rt').classList.add('rt--live');
    const marks = steps.map((s, i) => i === 0 ? .02 : i / last * .92);
    const set = p => { rt.style.setProperty('--p', p.toFixed(3)); steps.forEach((s, i) => s.classList.toggle('is-on', p >= marks[i])); };
    set(0);
    ScrollTrigger.create({ trigger: rt, start: 'top 90%', end: 'top 55%', onUpdate: s => set(s.progress), onRefresh: s => set(s.progress) });
    // gentle parallax inside each photo frame
    rt.querySelectorAll('.rt__img img').forEach(img => gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: img.parentNode, start: 'top bottom', end: 'bottom top', scrub: true } }));
  } else {
    rt.style.setProperty('--p', 1);
    steps.forEach(s => s.classList.add('is-on'));
  }
}

})();

/* ===== 08-reviews.js ===== */
;(() => {
/* Reviews (helper B): each swipe row becomes an endless row (reviews glide left, Facebook comments glide right).
   Pause on hover, drag or swipe to move (with a soft fling), a tap after a drag never opens the lightbox.
   Rows slide in a little from opposite sides as the section scrolls in (scrubbed, reverses).
   Reduced motion: the plain swipe rows with arrows stay. */
const root = document.getElementById('reviews');
if (root && !AH.reduce) {
  root.querySelectorAll('[data-rv-loop]').forEach(set => {
    const dir = +set.dataset.rvLoop || 1;
    const view = set.querySelector('.swipe'), track = set.querySelector('.swipe__track');
    const originals = [...track.children];
    set.classList.add('is-loop');
    track.removeAttribute('tabindex');
    let setW = 1, pos = 0, entry = 0, last = 0, hover = false, drag = null, fling = 0, visible = false, raf = 0, moved = false;
    const gap = () => parseFloat(getComputedStyle(track).columnGap) || 16;
    const build = () => {
      track.querySelectorAll('[data-clone]').forEach(c => c.remove());
      const shown = originals.filter(c => c.offsetWidth > 0);
      setW = Math.max(1, shown.reduce((w, c) => w + c.getBoundingClientRect().width, 0) + gap() * shown.length);
      let total = setW;
      while (total < setW + view.clientWidth + 200) {
        originals.forEach(c => {
          const k = c.cloneNode(true);
          k.setAttribute('data-clone', ''); k.setAttribute('aria-hidden', 'true'); k.removeAttribute('role');
          if (k.matches('button')) k.tabIndex = -1;
          track.appendChild(k);
        });
        total += setW;
      }
    };
    const paint = () => { pos = ((pos % setW) + setW) % setW; track.style.transform = `translate3d(${(-pos + entry).toFixed(2)}px,0,0)`; };
    const speed = () => (AH.isPhone() ? 20 : 28);
    const tick = t => {
      const dt = Math.min((t - (last || t)) / 1000, .05); last = t;
      if (!drag || !drag.on) {
        if (Math.abs(fling) > 8) { pos += fling * dt; fling *= Math.pow(.05, dt); }
        else { fling = 0; if (!hover && !set.querySelector(':focus-visible')) pos += dir * speed() * dt; }
      }
      paint();
      raf = visible ? requestAnimationFrame(tick) : 0;
    };
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && !raf) { last = 0; raf = requestAnimationFrame(tick); } }, { rootMargin: '120px' }).observe(view);

    view.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
    view.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') hover = false; });
    view.addEventListener('pointerdown', e => {
      if (e.button) return;
      drag = { x: e.clientX, y: e.clientY, p: pos, on: false, lx: e.clientX, lt: performance.now(), v: 0, id: e.pointerId };
      fling = 0; moved = false;
    });
    view.addEventListener('pointermove', e => {
      if (!drag || e.pointerId !== drag.id) return;
      const dx = e.clientX - drag.x;
      if (!drag.on) {
        if (Math.abs(dx) < 6) return;
        if (Math.abs(e.clientY - drag.y) > Math.abs(dx)) { drag = null; return; }
        drag.on = true; moved = true; view.classList.add('is-drag'); view.setPointerCapture(e.pointerId);
      }
      const now = performance.now(), dtm = Math.max(now - drag.lt, 1);
      drag.v = drag.v * .5 + (-(e.clientX - drag.lx) / dtm * 1000) * .5; drag.lx = e.clientX; drag.lt = now;
      pos = drag.p - dx; paint();
    });
    const end = () => { if (!drag) return; if (drag.on) fling = Math.max(-2400, Math.min(2400, drag.v)); drag = null; view.classList.remove('is-drag'); };
    ['pointerup', 'pointercancel', 'lostpointercapture'].forEach(n => view.addEventListener(n, end));
    // a click that ends a drag must not open the lightbox (capture runs before the core's document listener)
    view.addEventListener('click', e => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);

    const imgs = [...track.querySelectorAll('img')];
    const rebuild = () => { if (!built) return; build(); paint(); };
    let built = false;
    const init = () => { if (built) return; built = true; build(); pos = dir > 0 ? 0 : setW * .4; paint(); imgs.forEach(i => { if (!i.complete) i.addEventListener('load', rebuild, { once: true }); }); };
    new IntersectionObserver(([e], o) => { if (e.isIntersecting) { init(); o.disconnect(); } }, { rootMargin: '900px 0px' }).observe(view);
    let rt; addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(rebuild, 150); });

    if (AH.hasGsap) {
      const o = { e: 0 };
      gsap.fromTo(o, { e: dir * 140 }, { e: 0, ease: 'none', onUpdate: () => { entry = o.e; if (!raf) paint(); }, scrollTrigger: { trigger: view, start: 'top bottom', end: 'top 45%', scrub: .6 } });
    }
  });
}

})();

/* ===== 09-range.js ===== */
;(() => {
/* Shop the range (helper B): pill tabs with a sliding indicator, panels crossfade in place.
   Arrow keys move between tabs (WAI-ARIA tabs pattern). */
const root = document.getElementById('range');
if (root) {
  const tabs = [...root.querySelectorAll('[data-rg-tab]')], panels = [...root.querySelectorAll('[data-rg-panel]')], pill = root.querySelector('.rg-tabs__pill');
  let cur = 0;
  const place = () => { const t = tabs[cur]; pill.style.width = t.offsetWidth + 'px'; pill.style.transform = `translateX(${t.offsetLeft}px)`; };
  const show = (i, focus) => {
    cur = i;
    tabs.forEach((t, k) => { t.setAttribute('aria-selected', k === i); t.tabIndex = k === i ? 0 : -1; });
    panels.forEach((p, k) => { const on = k === i; p.classList.toggle('is-on', on); p.inert = !on; if (on) { const tr = p.querySelector('.swipe__track'); tr.scrollLeft = 0; tr.dispatchEvent(new Event('scroll')); } });
    place();
    if (focus) tabs[i].focus();
  };
  tabs.forEach((t, i) => {
    t.addEventListener('click', () => show(i));
    t.addEventListener('keydown', e => {
      const k = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); show((cur + k + tabs.length) % tabs.length, true); }
      if (e.key === 'Home') { e.preventDefault(); show(0, true); }
      if (e.key === 'End') { e.preventDefault(); show(tabs.length - 1, true); }
    });
  });
  // no transition on first placement
  pill.style.transition = 'none'; show(0); pill.offsetWidth; pill.style.transition = '';
  addEventListener('resize', place);
  if (document.fonts) document.fonts.ready.then(place);
}

})();

/* ===== 10-story.js ===== */
;(() => {
/* 10. Founder story (helper A).
   Timeline line draws from the first to the last dot as you scroll; each step lights up when the line reaches it
   and dims again when scrolling back. The 7,000+ counts up once, the first time its step lights up.
   Reduced motion or no GSAP: everything shown, line full, number final. */
const tl = document.querySelector('[data-tl]');
if (tl) {
  const nodes = [...tl.querySelectorAll('.story__node')], dots = nodes.map(n => n.querySelector('.story__dot'));
  const line = tl.querySelector('.story__line'), last = nodes.length - 1, num = tl.querySelector('[data-count]');

  const place = () => {
    const f = tl.getBoundingClientRect(), a = dots[0].getBoundingClientRect(), z = dots[last].getBoundingClientRect();
    const ax = a.left + a.width / 2 - f.left, ay = a.top + a.height / 2 - f.top, zx = z.left + z.width / 2 - f.left, zy = z.top + z.height / 2 - f.top;
    const v = Math.abs(zx - ax) < 2;
    line.classList.toggle('is-v', v);
    Object.assign(line.style, v ? { left: ax - 1 + 'px', top: ay + 'px', width: '2px', height: zy - ay + 'px' } : { left: ax + 'px', top: ay - 1 + 'px', width: zx - ax + 'px', height: '2px' });
  };
  place();
  if ('ResizeObserver' in window) new ResizeObserver(place).observe(tl); else addEventListener('resize', place);

  if (AH.hasGsap && !AH.reduce) {
    tl.closest('.story').classList.add('story--live');
    const target = +num.dataset.count, fmt = v => Math.round(v).toLocaleString('en-US');
    let counted = false;
    num.textContent = '0';
    const count = () => { counted = true; const o = { v: 0 }; gsap.to(o, { v: target, duration: 1.1, ease: 'power2.out', onUpdate: () => { num.textContent = fmt(o.v); } }); };
    const marks = nodes.map((n, i) => i === 0 ? .02 : i / last * .96);
    const set = p => {
      tl.style.setProperty('--p', p.toFixed(3));
      nodes.forEach((n, i) => n.classList.toggle('is-on', p >= marks[i]));
      if (!counted && p >= marks[last]) count();
    };
    set(0);
    const st = { p: 0 }; let tw;
    const run = to => { if (tw) tw.kill(); tw = gsap.to(st, { p: to, duration: to ? 1.6 : .3, ease: to ? 'power1.inOut' : 'none', onUpdate: () => set(st.p) }); };
    ScrollTrigger.create({ trigger: tl, start: 'top 88%', onEnter: () => run(1), onLeaveBack: () => run(0) });
  } else {
    tl.style.setProperty('--p', 1);
    nodes.forEach(n => n.classList.add('is-on'));
  }
}

})();

/* ===== 11-order.js ===== */
;(() => {
/* How ordering works (helper B): an amber line draws down through the 3 steps while you scroll,
   each step lights up when the line reaches it. Scrubbed, so it reverses cleanly. Reduced motion: all lit. */
const root = document.getElementById('order');
if (root) {
  const wrap = root.querySelector('[data-od-steps]'), steps = [...wrap.querySelectorAll('.od-step')];
  const setEnd = () => {
    const ic = steps[steps.length - 1].querySelector('.od-step__ic'), r = ic.getBoundingClientRect();
    wrap.style.setProperty('--end', Math.max(0, wrap.getBoundingClientRect().bottom - (r.top + r.height / 2)) + 'px');
  };
  setEnd(); addEventListener('resize', setEnd);
  if (document.fonts) document.fonts.ready.then(setEnd);

  if (AH.hasGsap && !AH.reduce) {
    wrap.classList.add('is-js');
    const marks = steps.map((s, i) => i === 0 ? .02 : i / (steps.length - 1) - .02);
    const upd = p => { wrap.style.setProperty('--p', p.toFixed(4)); steps.forEach((s, i) => s.classList.toggle('is-on', p >= marks[i])); };
    const st = { p: 0 }; upd(0);
    gsap.to(st, { p: 1, ease: 'none', onUpdate: () => upd(st.p), scrollTrigger: { trigger: wrap, start: 'top 85%', end: 'center 60%', scrub: .5 } });
  }
}

})();

/* ===== 12-faq.js ===== */
;(() => {
/* FAQ (helper B): accordion, only one open at a time, button + aria-expanded. The e-book cover settles
   from a small tilt as the card scrolls in (scrubbed, reverses). */
const root = document.getElementById('faq');
if (root) {
  const items = [...root.querySelectorAll('.fq-item')];
  const set = (it, open) => { it.classList.toggle('is-open', open); it.querySelector('.fq-q').setAttribute('aria-expanded', open); };
  items.forEach(it => it.querySelector('.fq-q').addEventListener('click', () => {
    const open = !it.classList.contains('is-open');
    items.forEach(o => { if (o !== it) set(o, false); });
    set(it, open);
  }));
  if (items[0] && !AH.isPhone()) set(items[0], true); // desktop opens the first answer, phone starts closed (shorter)

  const cover = root.querySelector('[data-fq-cover]'); // vars set on the box, the img inherits (hover can still override)
  if (cover && AH.hasGsap && !AH.reduce) {
    gsap.fromTo(cover, { '--tilt': '-11deg', '--lift': '18px' }, { '--tilt': '-4deg', '--lift': '0px', ease: 'none', scrollTrigger: { trigger: root.querySelector('.fq-book'), start: 'top 95%', end: 'top 45%', scrub: .6 } });
  }
}

})();

/* ===== 13-final.js ===== */
;(() => {
/* Final order: pick a pack, the Buy now item, WhatsApp message and total update; photo drifts slowly with scroll */
const pick = document.querySelector('.final__pick');
if (pick) {
  const btns = [...pick.querySelectorAll('[role=radio]')], pill = pick.querySelector('.final__pill'), wa = document.querySelector('[data-final-wa]'), buyBtn = document.querySelector('[data-final-buy]'), total = document.querySelector('[data-final-total]');
  const choose = i => {
    btns.forEach((b, k) => { b.setAttribute('aria-checked', k === i); b.tabIndex = k === i ? 0 : -1; });
    pill.style.transform = `translateX(${i * 100}%)`;
    const b = btns[i], price = +b.dataset.price.replace(',', '');
    wa.dataset.wa = `Assalam o Alaikum, I want to order: Attari Herbal Hair Oil, ${b.dataset.pack}, Rs ${b.dataset.price}. Cash on Delivery.`;
    wa.href = AH.waUrl(wa.dataset.wa);
    if (buyBtn) buyBtn.dataset.buy = `Attari Herbal Hair Oil, ${b.dataset.pack}|${b.dataset.price}`;
    total.textContent = `Rs ${(price + 199).toLocaleString('en-US')}`;
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => choose(i));
    b.addEventListener('keydown', e => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (d) { const n = (i + d + 3) % 3; choose(n); btns[n].focus(); } });
  });
  choose(0);
}
const fimg = document.querySelector('.final__bg img');
if (fimg && AH.hasGsap && !AH.reduce) gsap.fromTo(fimg, { yPercent: -6 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: '.final', start: 'top bottom', end: 'bottom top', scrub: true } });

})();