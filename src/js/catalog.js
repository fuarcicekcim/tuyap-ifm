import { cart, tl } from './cart.js';
import { showCartToast } from './cart-toast.js';
import { track } from './analytics.js';
import { syncPrices } from './prices.js';
import { compileQuery, searchEntry, matches, rankByQuery } from './catalog-search.js';

// İlk açılışta ve her "Daha fazla göster" tıkında hedef ürün sayısı; gerçek sayı, ızgarada boş hücre kalmayacak şekilde yukarı yuvarlanır.
const FIRST = 12;
const MORE = 16;

function readProducts() {
  try { return new Map(JSON.parse(document.getElementById('catalog-data')?.textContent || '[]').map((p) => [p.id, p])); } catch { return new Map(); }
}

function initFilters(products) {
  const grid = document.querySelector('[data-grid]');
  const more = document.querySelector('[data-more]');
  // Kategori sayfalarındaki statik ızgarada filtre sekmeleri ve "Daha fazla göster" düğmesi yoktur; yapılacak bir şey kalmaz.
  // (Eskiden burada `more` boşken addEventListener çağrılıyor, hata bu sayfalarda "Siparişe ekle"yi ve sonraki kodu durduruyordu.)
  if (!grid || !more) return;
  // Canlı katalog katmanı (live-catalog.js) kart sırasını ve durumlarını sonradan değiştirebilir; bu yüzden `let`.
  let cards = [...grid.querySelectorAll('.card')];
  let ranks = new Map([...products.keys()].map((id, index) => [id, index]));
  const rank = (card) => ranks.get(card.dataset.productId) ?? Number.MAX_SAFE_INTEGER;
  // Kategori sekmeleri: stokta olanlar önce, başta "En çok satan" etiketliler (sıraya göre), stokta olmayanlar en sonda.
  const bestKey = (card) => (card.dataset.best ? Number(card.dataset.best) : 99);
  const sortForCategory = () => [...cards].sort((a, b) => ('oos' in a.dataset) - ('oos' in b.dataset) || bestKey(a) - bestKey(b) || rank(a) - rank(b));
  let categoryOrder = sortForCategory();
  let currentOrder = cards;
  let filter = 'all';
  let extra = 0;
  const wide = window.matchMedia('(min-width: 1024px)');

  // Ürün araması: kutu, temizle düğmesi, durum satırı ve sonuç yok kutusu ana sayfa şablonundan gelir (scripts/pages/home.mjs).
  const search = document.querySelector('[data-search]');
  const clearButton = document.querySelector('[data-search-clear]');
  const statusLine = document.querySelector('[data-search-status]');
  const emptyBox = document.querySelector('[data-search-empty]');
  const emptyTitle = emptyBox?.querySelector('[data-empty-title]');
  const chips = [...document.querySelectorAll('[data-filter]')];
  const index = new Map(cards.map((card) => {
    const product = products.get(card.dataset.productId);
    return [card, searchEntry(product?.name || card.querySelector('.card__title')?.textContent || '', product?.cat || '')];
  }));
  let query = compileQuery('');
  let rawQuery = '';
  let statusTimer = 0;
  // Masaüstünde "Tümü" görünümünde ilk kart 2 sütun x 2 satır yer kaplar (sections.css .grid--all .card--feature).
  const columns = () => getComputedStyle(grid).gridTemplateColumns.split(' ').filter(Boolean).length || 2;
  const fit = (count, total, feature) => {
    if (count >= total) return total;
    const cols = columns();
    const base = feature ? 2 * (cols - 2) + 1 : 0;
    return Math.min(total, count <= base ? base : base + Math.ceil((count - base) / cols) * cols);
  };

  // Durum satırı ekran okuyucu için yazarken değil, kısa bir duraklamadan sonra güncellenir.
  const announce = (count) => {
    if (!statusLine) return;
    clearTimeout(statusTimer);
    if (!query.active) { statusLine.textContent = ''; return; }
    statusTimer = setTimeout(() => {
      statusLine.textContent = count ? `“${rawQuery.trim()}” için ${count} ürün` : 'Eşleşen ürün bulunamadı';
      statusLine.classList.toggle('sr-only', count === 0);
    }, 400);
  };

  const apply = () => {
    const searching = query.active;
    const base = filter === 'all' ? cards : categoryOrder;
    const ordered = searching ? rankByQuery(base, index, query) : base;
    if (ordered !== currentOrder) {
      const fragment = document.createDocumentFragment();
      ordered.forEach((card) => fragment.append(card));
      grid.append(fragment);
      currentOrder = ordered;
    }
    // Satışa kapatılmış (data-inactive) ürünler hiçbir sekmede görünmez; sayfada kalır, canlıda yeniden açılabilir.
    const found = new Set(cards.filter((c) => !('inactive' in c.dataset) && (!searching || matches(index.get(c), query))));
    // Sekme sayıları arama sonucuna göre güncellenir; böylece hangi kategoride kaç eşleşme olduğu görünür.
    const counts = { all: found.size, vip: 0 };
    found.forEach((c) => { if ('vip' in c.dataset) counts.vip += 1; counts[c.dataset.cat] = (counts[c.dataset.cat] || 0) + 1; });
    chips.forEach((chip) => {
      const n = counts[chip.dataset.filter] || 0;
      const label = chip.querySelector('[data-count]');
      if (label) label.textContent = String(n);
      chip.toggleAttribute('data-zero', n === 0);
    });
    const visible = ordered.filter((c) => found.has(c) && (filter === 'all' || (filter === 'vip' ? 'vip' in c.dataset : c.dataset.cat === filter)));
    cards.forEach((c) => { c.hidden = true; });
    // Aramada sonuçların hepsi gösterilir ve ilk kart büyütülmez; "Tümü" vitrininde eski düzen korunur.
    const limit = searching ? visible.length : fit(FIRST + extra, visible.length, filter === 'all' && wide.matches && cards.some((c) => c.classList.contains('card--feature')));
    visible.slice(0, limit).forEach((c) => { c.hidden = false; });
    grid.classList.toggle('grid--all', filter === 'all' && !searching);
    const rest = visible.length - limit;
    more.hidden = rest <= 0;
    more.textContent = `Daha fazla göster (${rest})`;
    if (emptyBox) {
      emptyBox.hidden = visible.length > 0;
      if (emptyTitle) emptyTitle.textContent = searching ? `“${rawQuery.trim()}” ile eşleşen ürün bulunamadı` : 'Bu kategoride şu an ürün bulunmuyor';
    }
    announce(visible.length);
  };

  const select = (id) => {
    filter = id;
    extra = 0;
    chips.forEach((chip) => chip.setAttribute('aria-pressed', String(chip.dataset.filter === id)));
  };
  chips.forEach((chip) => chip.addEventListener('click', () => { select(chip.dataset.filter); apply(); }));

  const setQuery = (value) => {
    const wasIdle = !query.active;
    rawQuery = value;
    query = compileQuery(value);
    if (clearButton) clearButton.hidden = !value;
    // Aramaya başlayan kişi ürünü adıyla arıyordur: açık kategori sekmesi aramayı daraltmasın diye Tümü'ne dönülür.
    if (wasIdle && query.active && filter !== 'all') select('all');
    extra = 0;
    apply();
  };
  const resetSearch = () => { if (search) search.value = ''; setQuery(''); };
  search?.addEventListener('input', () => setQuery(search.value));
  search?.addEventListener('keydown', (event) => { if (event.key === 'Escape' && search.value) { event.preventDefault(); resetSearch(); } });
  clearButton?.addEventListener('click', () => { resetSearch(); search?.focus(); });
  document.querySelector('[data-search-form]')?.addEventListener('submit', (event) => { event.preventDefault(); search?.blur(); });
  emptyBox?.querySelector('[data-search-reset]')?.addEventListener('click', () => { select('all'); resetSearch(); });
  // Geri tuşuyla dönüldüğünde tarayıcı kutunun değerini geri getirmiş olabilir.
  if (search?.value) { rawQuery = search.value; query = compileQuery(search.value); if (clearButton) clearButton.hidden = false; }

  more.addEventListener('click', () => { extra += MORE; apply(); });
  // Pencere genişliği sütun sayısını değiştirirse boş hücre kalmaması için yeniden hesapla.
  wide.addEventListener('change', () => apply());
  window.matchMedia('(min-width: 768px)').addEventListener('change', () => apply());
  // Canlı katalog katmanı sıra/durum değiştirdiğinde: kartları yeni sıraya diz (`home`: ana sayfa sırası, `rank`: fiyata göre
  // kategori sırası) ve görünümü yeniden uygula. Bilinmeyen kartlar sona gider.
  viewRefresh = ({ home, rank: byPrice }) => {
    const byId = new Map(cards.map((card) => [card.dataset.productId, card]));
    const known = new Set(home);
    cards = [...home.map((id) => byId.get(id)).filter(Boolean), ...cards.filter((card) => !known.has(card.dataset.productId))];
    ranks = new Map(byPrice.map((id, index) => [id, index]));
    categoryOrder = sortForCategory();
    currentOrder = null;
    apply();
  };
  if (grid.dataset.grid !== 'static') apply();
}

// Ana sayfadaki ızgara filtresinin dışarıdan (canlı katalog katmanından) yenilenmesi; ızgara yoksa hiçbir şey yapmaz.
let viewRefresh = () => {};
export const refreshCatalogView = (order) => viewRefresh(order);

export function initCatalog() {
  const products = readProducts();
  if (document.getElementById('catalog-data')) cart.reconcileCatalog(products);
  initFilters(products);

  const drawer = document.querySelector('[data-drawer]');
  const drawerNotice = drawer?.querySelector('[data-cart-notice]');
  let noticeTimer;

  // Çekmece kapalıyken sağ üstte süzülen bildirim kartı (js/cart-toast.js); çekmece açıkken (içeriden ekleme) eski satır içi not.
  const showAddedNotice = (info) => {
    if (!drawer?.classList.contains('is-open')) { showCartToast({ ...info, count: cart.count }); return; }
    if (!drawerNotice) return;
    clearTimeout(noticeTimer);
    const count = document.createElement('span');
    count.className = 'sr-only';
    count.textContent = ` Sepette ${cart.count} ürün var.`;
    drawerNotice.replaceChildren('Sepete eklendi.', count);
    drawerNotice.classList.add('is-visible');
    noticeTimer = setTimeout(() => drawerNotice.classList.remove('is-visible'), 2400);
  };

  document.addEventListener('click', (e) => {
    if (!e.target.closest('[data-pkg], [data-add], [data-price-whatsapp]')) return;
    syncPrices();
    const previousCount = cart.count;
    const pkgBtn = e.target.closest('[data-pkg]');
    if (pkgBtn) {
      const list = pkgBtn.dataset.pkg.split(',').map((s) => {
        const [id, qty] = s.split(':');
        return { product: products.get(id), qty: Number(qty) || 1 };
      });
      const name = pkgBtn.dataset.pkgName;
      if (!cart.addMany(list, name)) return;
      const value = list.reduce((s, x) => s + x.product.price * x.qty, 0);
      track('add_to_cart', { item_list_name: name, value, currency: 'TRY', items: list.map((x) => ({ item_id: x.product.id, item_name: x.product.name, quantity: x.qty, price: x.product.price })) });
      const label = pkgBtn.querySelector('span');
      if (label) { label.textContent = 'Pakete eklendi'; setTimeout(() => { label.textContent = 'Paketi ekle'; }, 1600); }
      if (cart.count > previousCount) {
        const pieces = list.reduce((s, x) => s + x.qty, 0);
        showAddedNotice({ name: name || 'Paket', image: list[0]?.product.image, priceText: tl(value), qtyText: `${pieces} ürün` });
      }
      return;
    }
    const btn = e.target.closest('[data-add]');
    if (!btn) return;
    const product = products.get(btn.dataset.add);
    if (!cart.add(product)) return;
    track('add_to_cart', { item_id: product.id, item_name: product.name, value: product.price, currency: 'TRY' });
    const label = btn.querySelector('span');
    btn.classList.add('is-added');
    if (label) label.textContent = 'Eklendi';
    setTimeout(() => { btn.classList.remove('is-added'); if (label) label.textContent = 'Siparişe ekle'; }, 1600);
    if (cart.count > previousCount) {
      const line = cart.items.find((i) => i.id === product.id);
      showAddedNotice({ id: product.id, name: product.name, image: product.image, priceText: tl(product.price), qtyText: line && line.qty > 1 ? `${line.qty} adet` : '' });
    }
  });

  return products;
}
