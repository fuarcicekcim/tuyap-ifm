// Ürün kartında fare üzerindeyken ürünün fotoğrafları sırayla belirir (kapak → 2. → 3. … → yeniden kapak).
//
// Fotoğraf listesi ürün sayfasındaki galeriyle aynıdır: ürüne eklenen fotoğraflar (`images`, ilki kapak). Temsili/üretilmiş
// fuar görünümü artık gösterilmez (kullanıcı kararı 13 Aralık 2026). Tek fotoğraflı üründe hiçbir şey olmaz.
// Yalnız gerçek fare olan cihazda ve hareket azaltma kapalıyken çalışır; dokunmatikte kart olduğu gibi kalır.
// Fotoğraflar ilk üzerine gelişte oluşturulur ve indirilir, böylece sayfanın ilk yüküne maliyeti yoktur.
// Statik HTML'e dokunulmaz: ürün verisi `#catalog-data` (canlı katalogda güncellenen aynı Map) üzerinden okunur.

const FINE_MOUSE = '(hover: hover) and (pointer: fine)';
const REDUCED = '(prefers-reduced-motion: reduce)';
const FIRST_DELAY = 450;  // Fare kartta bu kadar kalırsa ikinci fotoğrafa geçilir; hızlıca geçerken hiçbir şey oynamaz.
const STEP = 1500;        // Her fotoğrafın ekranda kalma süresi.
const FADE = 800;         // CSS'teki geçiş süresiyle (.card__photo) aynı olmalı.
const RETRY = 250;        // Sıradaki fotoğraf inmediyse bu kadar sonra yeniden denenir.

const address = (src) => { try { const url = new URL(src, location.href); return url.pathname + url.search; } catch { return src; } };

export function cardPhotos(product) {
  const photos = product.images?.length ? product.images : [product.image];
  const seen = new Set();
  return photos.filter((src) => { const key = address(src); return seen.has(key) ? false : (seen.add(key), true); });
}

export function initCardHover(products) {
  if (!products?.size) return;
  const states = new WeakMap();
  const usable = () => window.matchMedia(FINE_MOUSE).matches && !window.matchMedia(REDUCED).matches;

  function build(media, photos) {
    const layer = document.createElement('span');
    layer.className = 'card__photos';
    layer.setAttribute('aria-hidden', 'true');
    const layers = photos.slice(1).map((src) => {
      const img = new Image();
      img.className = 'card__photo';
      img.alt = '';
      img.decoding = 'async';
      img.draggable = false;
      img.src = src;
      layer.append(img);
      return img;
    });
    const dots = document.createElement('span');
    dots.className = 'card__dots';
    const markers = photos.map(() => {
      const dot = document.createElement('i');
      dot.className = 'card__dot';
      dots.append(dot);
      return dot;
    });
    layer.append(dots);
    media.querySelector('img')?.after(layer);
    return { layer, layers, dots, markers, key: photos.join('|'), index: 0, depth: 0, timer: 0, settle: 0 };
  }

  function show(state, index) {
    state.index = index;
    state.layers.forEach((img, i) => {
      if (i + 1 === index) { img.style.zIndex = String(++state.depth); img.classList.add('is-on'); }
      else if (index === 0) img.classList.remove('is-on');
    });
    // Yeni fotoğraf tam göründükten sonra altında kalanlar kapatılır; geçiş sırasında alttaki kapak görünmez.
    clearTimeout(state.settle);
    if (index > 0) {
      state.settle = setTimeout(() => state.layers.forEach((img, i) => { if (i + 1 !== state.index) img.classList.remove('is-on'); }), FADE + 60);
    }
    state.markers.forEach((dot, i) => dot.classList.toggle('is-active', i === index));
  }

  function schedule(state, delay) {
    clearTimeout(state.timer);
    state.timer = setTimeout(() => advance(state), delay);
  }

  function advance(state) {
    const next = (state.index + 1) % state.markers.length;
    const img = next > 0 ? state.layers[next - 1] : null;
    // İnmemiş fotoğraf için boş kutu göstermek yerine kısa süre beklenir.
    if (img && !(img.complete && img.naturalWidth > 0)) { schedule(state, RETRY); return; }
    show(state, next);
    schedule(state, STEP);
  }

  function start(card) {
    if (!usable()) return;
    const product = products.get(card.dataset.productId);
    const media = card.querySelector('.card__media');
    if (!product || !media || !media.querySelector('img')) return;
    const photos = cardPhotos(product);
    if (photos.length < 2) return;
    let state = states.get(media);
    // Fotoğraflar (canlı katalogda) değiştiyse katman baştan kurulur.
    if (state && state.key !== photos.join('|')) { state.layer.remove(); state = null; }
    if (!state) { state = build(media, photos); states.set(media, state); }
    state.dots.classList.add('is-visible');
    schedule(state, FIRST_DELAY);
  }

  function stop(card) {
    const media = card.querySelector('.card__media');
    const state = media && states.get(media);
    if (!state) return;
    clearTimeout(state.timer);
    state.dots.classList.remove('is-visible');
    if (state.index !== 0) show(state, 0);
  }

  document.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target.closest?.('.card');
    if (card && !card.contains(event.relatedTarget)) start(card);
  });
  document.addEventListener('pointerout', (event) => {
    if (event.pointerType !== 'mouse') return;
    const card = event.target.closest?.('.card');
    if (card && !card.contains(event.relatedTarget)) stop(card);
  });
}
