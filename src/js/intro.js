// Açılış (preloader) davranışı — "Kelime ayrışması". Görünüm ve kurallar: styles/intro.css başı.
// Yalnızca <html class="intro-on"> ise çalışır (karar: scripts/lib/intro-boot.mjs). GSAP'a bağlı değildir
// (Web Animations API kullanır); mobilde de hafif kalır.
//
// Koreografi (tam sürümde ≈ 5,5 sn, kısa sürümde ≈ 3 sn; ziyaretçi "Atla" ile ilk saniyeden sonra geçebilir):
//   1. "Fuar Çiçekçim" maskeden yükselir.
//   2. İki kelime birbirinden ayrılır ve köşelere süzülür (Fuar → sol üst, Çiçekçim → sağ alt). Bu sırada perde
//      yarı saydamlaşır: hero fotoğrafı arkada belirir ve yerine oturur ("hero yükleniyor" hissi).
//   3. Yolda kelimeler yukarı çekilir, yerlerine "TÜYAP" ve "İFM" yükselir (dönüşüm).
//   4. "İFM", "60 dk’da teslimat"a dönüşür; "TÜYAP" zarifçe çekilir.
//   5. Kısa bir okuma payı; perde yumuşakça silinir, menü ve hero metni belirir.
//
// Yükleme GERÇEKTİR: yazı tipleri, ilk büyük görsel, sayfa ve masaüstünde hareket paketi hazır olmadan perde kalkmaz.
// Koreografi bitince bunlar hâlâ bekliyorsa son kare ("60 dk’da teslimat") durur; en çok bekleme süresi dolunca perde yine kalkar.
//
// Sayfanın diğer bölümleriyle sözleşme (değişmedi): <html> sınıfları intro-on / intro-leaving / intro-after,
// 'fc:intro-reveal' (hero metni başlasın), 'fc:intro-done' olayları, window.__lenis durdur/başlat.

const EASE_SOFT = 'cubic-bezier(.45, 0, .2, 1)';   // ayrışma, süzülme
const EASE_OUT = 'cubic-bezier(.22, 1, .36, 1)';   // yazı yükselişi

// Süreler (ms) pace ile çarpılır. "short": dönen ziyaretçi ve iç sayfalar.
const TIMING = {
  full: { pace: 0.85, max: 9000, fail: 12000 },
  short: { pace: 0.5, max: 6000, fail: 9000 },
};

// Yazı tipleri sayfa açılmadan yüklenir: başlık ilk boyamada yedek yazı tipiyle çıkıp sonradan "zıplamasın".
// Türkçe karakterler latin-ext alt kümesini de çağırır.
const TR_TEXT = 'Fuar Çiçekçim İyi ışğş TÜYAP İFM 60 dk’da teslimat';
const FONTS = [
  '500 1em "Playfair Display"', 'italic 500 1em "Playfair Display"',
  '500 1em "Cormorant Garamond"', 'italic 500 1em "Cormorant Garamond"',
  '400 1em "Plus Jakarta Sans"', '600 1em "Plus Jakarta Sans"',
];

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

function imgReady(img) {
  if (!img) return Promise.resolve();
  if (img.loading === 'lazy') img.loading = 'eager';
  const loaded = img.complete ? Promise.resolve()
    : new Promise((r) => { img.addEventListener('load', r, { once: true }); img.addEventListener('error', r, { once: true }); });
  return loaded.then(() => (img.decode ? img.decode() : null)).catch(() => {});
}

const fontsReady = () => (document.fonts?.load
  ? Promise.all(FONTS.map((f) => document.fonts.load(f, TR_TEXT).catch(() => {})))
  : Promise.resolve());

// Sayfanın ilk büyük görseli: ana sayfada hero'nun ilk sahnesi, ürün sayfalarında ana fotoğraf.
const lcpImage = () => document.querySelector('[data-hero] .is-active img') || document.querySelector('main img[fetchpriority="high"]');

export function runIntro(opts = {}) {
  try {
    start(opts);
  } catch {
    // Ne olursa olsun ziyaretçi perdede takılı kalmasın.
    const html = document.documentElement;
    html.classList.remove('intro-on', 'intro-leaving');
    document.querySelector('[data-intro]')?.remove();
    document.body?.removeAttribute('aria-busy');
    window.dispatchEvent(new Event('fc:intro-reveal'));
    window.dispatchEvent(new Event('fc:intro-done'));
    window.__lenis?.start();
  }
}

function start({ motion } = {}) {
  const html = document.documentElement;
  const root = document.querySelector('[data-intro]');
  if (!root) return;
  if (!html.classList.contains('intro-on')) { root.remove(); return; }

  const flags = new Set((html.dataset.introFlags || '').split(','));
  const hold = flags.has('hold');
  const slow = flags.has('slow') ? 4 : 1;
  const cfg = TIMING[html.dataset.introMode === 'short' ? 'short' : 'full'];
  const T = { max: cfg.max * slow, fail: cfg.fail * slow };
  const d = (ms) => ms * cfg.pace * slow; // süre / gecikme

  const q = (sel) => root.querySelector(sel);
  const live = q('[data-intro-live]');
  const skipBtn = q('[data-intro-skip]');
  const content = q('.intro__content');
  const wA = q('[data-w="a"]');
  const wB = q('[data-w="b"]');
  const tTuyap = q('[data-label="tuyap"]');
  const tIfm = q('[data-label="ifm"]');
  const tDeliver = q('[data-label="deliver"]');
  const inner = (el) => el?.querySelector('.intro__t');

  performance.mark('fc-intro-start');
  root.classList.add('is-live');
  document.body.setAttribute('aria-busy', 'true');
  window.__lenis?.stop();
  if (live) live.textContent = 'Fuar Çiçekçim yükleniyor';

  // ---------- Gerçek yükleme görevleri ----------
  const tasks = [];
  const track = (name, promise) => {
    const t = { done: false };
    tasks.push(t);
    Promise.resolve(promise).catch(() => {}).then(() => { t.done = true; performance.mark(`fc-intro-task-${name}`); });
  };
  track('fonts', fontsReady());
  track('hero', imgReady(lcpImage()));
  track('load', document.readyState === 'complete' ? 1 : new Promise((r) => window.addEventListener('load', r, { once: true })));
  // Masaüstünde hero metin animasyonları hareket paketine bağlıdır; hazır olmadan perde açılmasın.
  track('motion', Promise.resolve().then(() => motion?.()));

  // ---------- Durum ----------
  const t0 = performance.now();
  let skipped = false;
  let exiting = false;
  let finished = false;
  let revealed = false;
  let release = null;
  const released = hold ? new Promise((r) => { release = r; }) : Promise.resolve();
  const anims = [];
  const run = (el, keyframes, options) => { const a = el.animate(keyframes, { fill: 'forwards', ...options }); anims.push(a); return a; };

  // Skip veya bitişte bekleyen adımlar hemen çözülür.
  const waiters = new Set();
  const nap = (ms) => new Promise((resolve) => {
    if (skipped) { resolve(); return; }
    const id = setTimeout(() => { waiters.delete(done); resolve(); }, ms);
    const done = () => { clearTimeout(id); resolve(); };
    waiters.add(done);
  });

  // Hero metni ve fotoğrafı: perde kalkmaya başlarken harekete geçer (aynı anda hissedilsin).
  const reveal = () => {
    if (revealed) return;
    revealed = true;
    performance.mark('fc-intro-reveal');
    html.classList.remove('intro-on');
    html.classList.add('intro-after');
    window.dispatchEvent(new Event('fc:intro-reveal'));
  };

  const onKey = (e) => { if (e.key === 'Escape') skip(); };

  function cleanup() {
    if (finished) return;
    finished = true;
    performance.mark('fc-intro-done');
    try { sessionStorage.setItem('fc-intro', '1'); localStorage.setItem('fc-seen', '1'); } catch { /* gizli sekme */ }
    reveal();
    html.classList.remove('intro-on', 'intro-leaving');
    html.removeAttribute('data-intro-mode');
    html.removeAttribute('data-intro-flags');
    document.body.removeAttribute('aria-busy');
    document.removeEventListener('keydown', onKey);
    root.remove();
    window.__lenis?.start();
    window.dispatchEvent(new Event('fc:intro-done'));
    setTimeout(() => html.classList.remove('intro-after', 'intro-peek'), 1300);
  }

  function skip() {
    if (skipped || finished) return;
    skipped = true;
    if (release) release();
    skipBtn?.setAttribute('hidden', '');
    [...waiters].forEach((fn) => fn());
    exit();
  }

  // ---------- Ölçüm: ortadaki kelimelerin köşe yazılarına süzülme yolu ----------
  function measure() {
    const rA = wA.getBoundingClientRect();
    const rB = wB.getBoundingClientRect();
    const lTuyap = tTuyap.getBoundingClientRect();
    const lIfm = tIfm.getBoundingClientRect();
    const fs = (el) => parseFloat(getComputedStyle(el).fontSize) || 16;
    const scaleA = fs(tTuyap) / fs(inner(wA));
    const scaleB = fs(tIfm) / fs(inner(wB));
    const cy = (r) => r.top + r.height / 2;
    // Ayrışma: sağ ve sol kenara güvenli boşluk bırakacak kadar (en çok görünür alanın %10'u).
    const safe = Math.max(16, parseFloat(getComputedStyle(root).getPropertyValue('--gutter')) || 16);
    const sep = Math.max(0, Math.min(window.innerWidth * 0.1, rA.left - safe, window.innerWidth - rB.right - safe));
    return {
      sep,
      a: { dx: lTuyap.left - rA.left, dy: cy(lTuyap) - cy(rA), s: scaleA },
      b: { dx: lIfm.right - rB.right, dy: cy(lIfm) - cy(rB), s: scaleB },
    };
  }

  // Yazıyı maskeye göre yükselt / çek.
  const rollIn = (el, dur, delay = 0) => run(inner(el), [
    { transform: 'translate3d(0, 112%, 0)', opacity: 0 },
    { transform: 'translate3d(0, 0, 0)', opacity: 1 },
  ], { duration: d(dur), delay: d(delay), easing: EASE_OUT });
  const rollOut = (el, dur, delay = 0) => run(inner(el), [
    { transform: 'translate3d(0, 0, 0)', opacity: 1 },
    { transform: 'translate3d(0, -112%, 0)', opacity: 0 },
  ], { duration: d(dur), delay: d(delay), easing: EASE_SOFT });

  // ---------- Koreografi ----------
  async function play() {
    // Başlıkta Türkçe karakterli yazı tipi hazır olmadan ölçüm yapılmaz (en çok 1,5 sn beklenir).
    await Promise.race([fontsReady(), wait(1500)]);
    if (skipped) return;
    await new Promise((r) => requestAnimationFrame(r));
    root.classList.add('is-playing');
    const m = measure();

    // 1) Başlık yükselir
    rollIn(wA, 900);
    rollIn(wB, 900, 130);
    await nap(d(900 + 130 + 450));
    if (skipped) return;

    // 2) Ayrışma ve köşelere süzülme: tek hareket, iki aşama (önce açılır, sonra süzülür)
    const MOVE = 1500;
    wA.style.transformOrigin = 'left center';
    wB.style.transformOrigin = 'right center';
    html.classList.add('intro-peek'); // hero fotoğrafı arkada yerine oturmaya başlar
    run(root, [{ backgroundColor: 'rgb(23 54 40 / 1)' }, { backgroundColor: 'rgb(23 54 40 / .58)' }], { duration: d(MOVE + 500), easing: EASE_SOFT });
    run(wA, [
      { transform: 'none', easing: EASE_SOFT },
      { transform: `translate3d(${-m.sep}px, 0, 0)`, offset: 0.3, easing: EASE_SOFT },
      { transform: `translate3d(${m.a.dx}px, ${m.a.dy}px, 0) scale(${m.a.s})` },
    ], { duration: d(MOVE) });
    run(wB, [
      { transform: 'none', easing: EASE_SOFT },
      { transform: `translate3d(${m.sep}px, 0, 0)`, offset: 0.3, easing: EASE_SOFT },
      { transform: `translate3d(${m.b.dx}px, ${m.b.dy}px, 0) scale(${m.b.s})` },
    ], { duration: d(MOVE) });
    await nap(d(MOVE * 0.72));
    if (skipped) return;

    // 3) Dönüşüm: kelimeler yukarı çekilir, yerlerine TÜYAP ve İFM yükselir
    rollOut(wA, 700);
    rollOut(wB, 700, 60);
    rollIn(tTuyap, 800, 120);
    rollIn(tIfm, 800, 200);
    if (live) live.textContent = 'TÜYAP ve İFM’ye standa teslim';
    await nap(d(800 + 200 + 150));
    if (skipped) return;

    // 4) İFM → "60 dk’da teslimat"; TÜYAP zarifçe çekilir
    rollOut(tTuyap, 800);
    rollOut(tIfm, 750);
    rollIn(tDeliver, 900, 250);
    if (live) live.textContent = 'Standa 60 dakikada teslimat';
    await nap(d(250 + 900 + 800));
    if (skipped) return;
    await released;
  }

  // ---------- Çıkış: perde yukarı kalkar ----------
  async function exit() {
    if (exiting || finished) return;
    exiting = true;
    performance.mark('fc-intro-complete');
    skipBtn?.setAttribute('hidden', '');
    root.classList.add('is-complete');
    if (live) live.textContent = 'Sayfa hazır';
    html.classList.add('intro-leaving'); // intro-on kalkınca da perde görünür kalsın
    const fast = skipped || performance.now() - t0 > T.max;
    const k = (fast ? 0.5 : 1) * slow * (cfg.pace < 1 ? 0.7 : 1);
    // Yazılar önce solar, perde ardından kalkar (çıkış girişten kısa).
    content?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 380 * k, easing: 'ease-out', fill: 'forwards' });
    const bg = getComputedStyle(root).backgroundColor;
    const fade = root.animate(
      [{ backgroundColor: bg }, { backgroundColor: 'rgb(23 54 40 / 0)' }],
      { duration: 1000 * k, delay: 150 * k, easing: EASE_SOFT, fill: 'forwards' },
    );
    setTimeout(reveal, 250 * k); // menü ve hero metni perde silinirken belirir
    await fade.finished.catch(() => {});
    cleanup();
  }

  // Yükleme görevleri bitince (veya en çok bekleme dolunca) perde kalkabilir.
  const loaded = () => new Promise((resolve) => {
    const check = () => {
      if (skipped || tasks.every((t) => t.done) || performance.now() - t0 > T.max) resolve();
      else setTimeout(check, 80);
    };
    check();
  });

  play().catch(() => {}).then(loaded).then(exit);

  // ---------- Atla, klavye, inceleme ----------
  document.addEventListener('keydown', onKey);
  skipBtn?.addEventListener('click', skip);
  root.addEventListener('pointerdown', (e) => { if (release && !e.target.closest('[data-intro-skip]')) release(); });
  setTimeout(() => {
    if (exiting || finished || !skipBtn) return;
    skipBtn.hidden = false;
    skipBtn.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 450, fill: 'forwards' });
  }, d(1000));

  // Güvenlik: ne olursa olsun belirli süre sonra perde kalkar (inceleme kipi hariç).
  if (!hold) setTimeout(() => { if (!finished) { exiting = true; cleanup(); } }, T.fail);
}
