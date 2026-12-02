// Sepete ekleme bildirimi: sağ üstte (telefonda üstte, tam genişlik) yumuşakça süzülen küçük kart.
// • Ürün küçük resmi, adı, fiyatı, "Sepete git" ve "Alışverişe devam et"; kapatma (×) ve ince geri sayım çizgisi.
// • Üzerine gelince veya odaktayken geri sayım durur; süre dolunca ya da × ile süzülerek kapanır.
// • Aynı ürün tekrar eklenirse yeni kart açılmaz, mevcut kart güncellenir (adet artar, süre yenilenir); en fazla 3 kart.
// • Yalnız transform/opacity animasyonu (Web Animations API); hareket azaltmada yalnız opaklık. Sayfa düzenini kaydırmaz (fixed).
// • Ekran okuyucu: kartlar canlı bölge değildir; ayrı, görünmez bir role="status" bölgesi "Sepete eklendi: …" der.
// Görünüm: styles/toast.css. Çağıran: js/catalog.js.

import { openDrawer } from './drawer.js';

const MAX = 3;
const LIFE = 4600;
const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';
const EASE_SOFT = 'cubic-bezier(.45, 0, .2, 1)';

const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
const narrow = window.matchMedia('(max-width: 767px)');

const PATHS = {
  check: '<path d="M20 6 9 17l-5-5"/>',
  x: '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>',
  bag: '<path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>',
};
const svg = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${PATHS[name]}</svg>`;

let host;
let announcer;
const toasts = []; // en yeni başta

function ensureHost() {
  if (host) return;
  host = document.createElement('div');
  host.className = 'toasts';
  host.setAttribute('role', 'region');
  host.setAttribute('aria-label', 'Sepet bildirimleri');
  announcer = document.createElement('p');
  announcer.className = 'sr-only';
  announcer.setAttribute('role', 'status');
  announcer.setAttribute('aria-live', 'polite');
  document.body.append(announcer, host);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && toasts.length && host.contains(document.activeElement)) dismissAll();
  });
}

const rects = () => new Map([...host.querySelectorAll('.toast:not(.is-leaving)')].map((el) => [el, el.getBoundingClientRect().top]));

// Bir kart eklenince/kalkınca diğerleri yeni yerine kayarak oturur (FLIP).
function flip(before) {
  if (reduced.matches) return;
  for (const [el, top] of before) {
    if (!el.isConnected) continue;
    const delta = top - el.getBoundingClientRect().top;
    if (Math.abs(delta) > 1) el.animate([{ transform: `translate3d(0, ${delta}px, 0)` }, { transform: 'translate3d(0, 0, 0)' }], { duration: 420, easing: EASE_OUT });
  }
}

function place() {
  // Üstte, sabit menünün hemen altında; menü görünmüyorsa güvenli alan boşluğuyla en üstte.
  const header = document.querySelector('.header');
  const bottom = header ? Math.max(header.getBoundingClientRect().bottom, 0) : 0;
  host.style.setProperty('--toast-top', `${Math.round(bottom + 10)}px`);
}

function fill(t, data) {
  const { el } = t;
  const img = el.querySelector('img');
  if (data.image && img.getAttribute('src') !== data.image) {
    img.classList.remove('is-in');
    img.onload = () => img.classList.add('is-in');   // fotoğraf gelince yumuşakça belirir (yer tutucu rengi üstünde)
    img.src = data.image;
    if (img.complete) img.classList.add('is-in');
  }
  img.closest('.toast__thumb').hidden = !data.image;
  el.querySelector('[data-ref="name"]').textContent = data.name;
  el.querySelector('[data-ref="meta"]').textContent = [data.priceText, data.qtyText].filter(Boolean).join(' · ');
  el.querySelector('[data-ref="sub"]').textContent = data.count ? `Sepetinizde ${data.count} ürün var` : '';
}

function startLife(t) {
  t.anim?.cancel();
  t.anim = t.bar.animate([{ transform: 'scaleX(1)' }, { transform: 'scaleX(0)' }], { duration: LIFE, easing: 'linear', fill: 'forwards' });
  t.anim.onfinish = () => dismiss(t);
  if (t.paused) t.anim.pause();
}

function dismiss(t, instant = false) {
  if (t.leaving) return;
  t.leaving = true;
  t.anim?.cancel();
  const index = toasts.indexOf(t);
  if (index >= 0) toasts.splice(index, 1);
  const { el } = t;
  el.classList.add('is-leaving');
  const done = () => {
    const before = rects();
    el.remove();
    flip(before);
  };
  if (instant) { el.remove(); return; }
  const frames = reduced.matches
    ? [{ opacity: 1 }, { opacity: 0 }]
    : [{ opacity: 1, transform: 'none' }, { opacity: 0, transform: narrow.matches ? 'translate3d(0, -10px, 0) scale(.98)' : 'translate3d(14px, -4px, 0) scale(.97)' }];
  el.animate(frames, { duration: 340, easing: EASE_SOFT, fill: 'forwards' }).finished.then(done, done);
}

function dismissAll() { [...toasts].forEach((t) => dismiss(t)); }

function create(data) {
  const el = document.createElement('div');
  el.className = 'toast';
  el.setAttribute('role', 'group');
  el.setAttribute('aria-label', 'Sepete eklendi');
  el.innerHTML = `
    <div class="toast__row">
      <span class="toast__thumb"><img alt="" width="60" height="60" decoding="async"></span>
      <div class="toast__main">
        <p class="toast__state"><span class="toast__check">${svg('check')}</span><span>Sepete eklendi</span></p>
        <p class="toast__name" data-ref="name"></p>
        <p class="toast__meta" data-ref="meta"></p>
        <p class="toast__sub" data-ref="sub"></p>
      </div>
      <button type="button" class="toast__x" data-act="close" aria-label="Bildirimi kapat">${svg('x')}</button>
    </div>
    <div class="toast__actions">
      <button type="button" class="toast__go" data-act="go">${svg('bag')}<span>Sepete git</span></button>
      <button type="button" class="toast__more" data-act="more">Alışverişe devam et</button>
    </div>
    <span class="toast__bar" aria-hidden="true"></span>`;
  const t = { id: data.id || '', el, bar: el.querySelector('.toast__bar'), anim: null, paused: false, leaving: false };
  fill(t, data);

  el.addEventListener('click', (e) => {
    const act = e.target.closest('[data-act]')?.dataset.act;
    if (act === 'go') { dismissAll(); openDrawer('cart_toast'); }
    else if (act === 'close' || act === 'more') dismiss(t);
  });
  const hold = () => { t.paused = true; t.anim?.pause(); };
  const release = () => { if (el.matches(':hover, :focus-within')) return; t.paused = false; t.anim?.play(); };
  el.addEventListener('pointerenter', hold);
  el.addEventListener('pointerleave', release);
  el.addEventListener('focusin', hold);
  el.addEventListener('focusout', () => setTimeout(release, 0));

  const before = rects();
  host.prepend(el);
  toasts.unshift(t);
  while (toasts.length > MAX) dismiss(toasts[toasts.length - 1], true);
  flip(before);

  const from = reduced.matches
    ? { opacity: 0 }
    : { opacity: 0, transform: narrow.matches ? 'translate3d(0, -14px, 0) scale(.97)' : 'translate3d(18px, -8px, 0) scale(.96)' };
  el.animate([from, { opacity: 1, transform: 'none' }], { duration: reduced.matches ? 200 : 560, easing: EASE_OUT, fill: 'backwards' });
  startLife(t);
  return t;
}

// data: { id, name, image, priceText, qtyText, count }
export function showCartToast(data) {
  ensureHost();
  place();
  let t = data.id ? toasts.find((x) => x.id === data.id && !x.leaving) : null;
  if (t) {
    fill(t, data);
    if (!reduced.matches) t.el.animate([{ transform: 'scale(1)' }, { transform: 'scale(1.025)' }, { transform: 'scale(1)' }], { duration: 440, easing: EASE_OUT });
    startLife(t);
  } else {
    t = create(data);
  }
  // Açık kalan eski kartlardaki "Sepetinizde N ürün var" notu da güncel sayıyı göstersin.
  for (const other of toasts) other.el.querySelector('[data-ref="sub"]').textContent = data.count ? `Sepetinizde ${data.count} ürün var` : '';
  announcer.textContent = '';
  setTimeout(() => { announcer.textContent = `Sepete eklendi: ${data.name}. Sepette ${data.count} ürün var.`; }, 60);
}
