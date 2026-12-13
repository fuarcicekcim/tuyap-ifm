(() => {
  'use strict';

  const storageKey = 'fuar-cicekcim:tuyap-ifm:catalog:v1';
  const defaultCatalog = structuredClone(window.FUAR_CATALOG);
  const listeners = new Set();
  const currency = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 });
  const categoryIds = defaultCatalog.categories.map(category => category.id);
  const badgeIds = defaultCatalog.badges.map(badge => badge.id);
  const siteBase = new URL('./', document.querySelector('script[src*="catalog-store.js"]').src);
  const legacyBestsellers = ['iki-dalli-beyaz-orkide', 'yucca-iki-govde', 'seflera', 'beyaz-lilyum-prestij-ferforje', 'antoryum'];
  const maxProductPhotos = 12;

  function validateImage(value) {
    if (typeof value !== 'string' || !value.trim()) return false;
    if (/^data:image\/(?:jpeg|png|webp|gif|avif);base64,[a-z\d+/=\s]+$/i.test(value)) return true;
    if (/^https?:\/\//i.test(value)) {
      try { return !new URL(value).username && !new URL(value).password; }
      catch { return false; }
    }
    let decoded;
    try { decoded = decodeURIComponent(value.replace(/^(?:\.\/|\/)/, '')); } catch { return false; }
    return /^(?:\.\/)?assets\/[\p{L}\p{N}_./?=&+()\-\s]+$/iu.test(decoded)
      && !/[\\\u0000-\u001f%]/u.test(decoded) && !decoded.split(/[/?#]/).some(part => part === '..' || part === '.');
  }

  function productPhotos(product) {
    return product?.images?.length ? product.images : product?.image ? [product.image] : [];
  }

  function productPhotoPath(value, id, { embedded = false, requireOrigin = false } = {}) {
    if (typeof value !== 'string' || !value.trim()) return null;
    const source = value.trim();
    if (embedded && /^data:image\/(?:webp|png|jpeg|gif|avif);base64,[a-z\d+/]+={0,2}$/i.test(source)) return source;
    if (/^https:\/\//.test(source)) {
      try {
        const url = new URL(source);
        const project = window.FUAR_LIVE?.url || window.FUAR_SUPABASE?.url;
        if (!/^[a-z\d-]+\.supabase\.co$/i.test(url.hostname) || url.port) return null;
        if (project ? url.origin !== new URL(project).origin : requireOrigin) return null;
        const folder = '/storage/v1/object/public/product-photos/';
        if (url.href !== source || url.username || url.password || url.search || url.hash || !url.pathname.startsWith(`${folder}${id}/`)) return null;
        const file = url.pathname.slice(folder.length + id.length + 1);
        return /^[a-f\d]{8}(?:-[a-f\d]{4}){3}-[a-f\d]{12}\.webp$/.test(file) ? url.href : null;
      } catch { return null; }
    }
    if (/[?#]/.test(source) || !validateImage(source)) return null;
    const local = decodeURIComponent(source.replace(/^(?:\.\/|\/)/, ''));
    return local.length <= 2047 && /^assets\/[\p{L}\p{N}_ .()/+-]+\.(?:webp|png|jpe?g|gif|avif)$/iu.test(local) && !local.split('/').includes('') ? local : null;
  }

  function parseSource(source) {
    if (typeof source !== 'string' || source.length > 30 * 1024 * 1024) throw new Error('Katalog metni okunamadı veya çok büyük.');
    const value = source.replace(/^\uFEFF/, '').trim();
    const match = /^window\.FUAR_CATALOG\s*=\s*(\{[\s\S]*\})\s*;?$/.exec(value);
    let parsed;
    try { parsed = JSON.parse(match ? match[1] : value); }
    catch { throw new Error('Katalog geçerli JSON veya window.FUAR_CATALOG = {...}; biçiminde olmalı.'); }
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) throw new Error('Katalog bir JSON nesnesi olmalı.');
    return parsed;
  }

  function hasManagedRanking(catalog = read()) {
    return catalog.products.some(product => Object.hasOwn(product, 'bestsellerRank'));
  }

  function bestsellerRank(product, catalog = read()) {
    if (hasManagedRanking(catalog)) return product.bestsellerRank ?? null;
    const index = legacyBestsellers.indexOf(product.id);
    return index < 0 ? null : index + 1;
  }

  function homeOrder(catalog = read()) {
    const products = catalog.products.filter(product => product.active !== false);
    const featured = products.filter(product => bestsellerRank(product, catalog) != null)
      .sort((a, b) => bestsellerRank(a, catalog) - bestsellerRank(b, catalog));
    const selected = new Set(featured.map(product => product.id));
    const remaining = products.filter(product => !selected.has(product.id)).sort((a, b) => a.price - b.price || a.id.localeCompare(b.id, 'tr'));
    const mixed = [];
    for (let low = 0, high = remaining.length - 1; low <= high;) {
      mixed.push(remaining[low++]);
      if (low <= high) mixed.push(remaining[high--]);
    }
    const fallback = new Map(mixed.map((product, index) => [product.id, index]));
    mixed.sort((a, b) => (a.sortOrder ?? Infinity) - (b.sortOrder ?? Infinity) || fallback.get(a.id) - fallback.get(b.id));
    return [...featured, ...mixed];
  }

  function text(value, label, maximum = 180) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > maximum) {
      throw new Error(`${label} alanını kontrol edin.`);
    }
    return value.trim();
  }

  function normalize(catalog) {
    if (!catalog || !Array.isArray(catalog.products)) throw new Error('Ürün verisi okunamadı.');
    const cartDiscount = {};
    if (catalog.cartDiscount != null) {
      if (!globalThis.FuarPricing?.validateCartDiscount) throw new Error('Sepet indirimi doğrulaması yüklenemedi. Sayfayı yenileyin.');
      const cartDiscountError = globalThis.FuarPricing.validateCartDiscount(catalog.cartDiscount);
      if (cartDiscountError) throw new Error(cartDiscountError);
      cartDiscount.cartDiscount = structuredClone(catalog.cartDiscount);
    }
    const settings = catalog.settings;
    const whatsapp = String(settings?.whatsapp ?? '').replace(/[\s()+\-]/g, '');
    const vat = Number(settings?.vat);
    if (!/^[1-9]\d{6,14}$/.test(whatsapp)) throw new Error('WhatsApp numarasını ülke koduyla yazın.');
    if (!Number.isFinite(vat) || vat < 0 || vat > 100) throw new Error('KDV oranı 0 ile 100 arasında olmalı.');
    const categories = categoryIds.map(id => ({
      id, name: text(catalog.categories?.find(category => category.id === id)?.name, 'Kategori adı', 60)
    }));
    const badges = badgeIds.map(id => ({
      id, name: text(catalog.badges?.find(badge => badge.id === id)?.name, 'Rozet adı', 70)
    }));
    const ids = new Set();
    const ranks = new Set();
    const products = catalog.products.map(product => {
      const id = text(product.id, 'Ürün kimliği', 90);
      if (!/^[a-z\d][a-z\d-]*$/i.test(id) || ids.has(id)) throw new Error('Ürün kimlikleri benzersiz olmalı.');
      ids.add(id);
      const price = Number(product.price);
      if (!Number.isFinite(price) || price < 0 || price > 1_000_000_000) throw new Error('Geçerli bir ürün fiyatı yazın.');
      if (!categoryIds.includes(product.category)) throw new Error('Bir ürün kategorisi seçin.');
      const name = text(product.name, 'Ürün adı', 100);
      if (product.images != null && (!Array.isArray(product.images) || product.images.length > maxProductPhotos)) {
        throw new Error(`${name}: En fazla ${maxProductPhotos} fotoğraf ekleyebilirsiniz.`);
      }
      const photos = product.images?.length ? product.images.map(photo => productPhotoPath(photo, id, { embedded: true })) : [];
      if (photos.some(photo => !photo) || new Set(photos).size !== photos.length || (!photos.length && !validateImage(product.image))) {
        throw new Error(`${name}: Fotoğrafları kontrol edin. Yüklenen dosyaları veya assets/ altında bulunan fotoğrafları kullanın.`);
      }
      if (Object.hasOwn(product, 'inStock') && typeof product.inStock !== 'boolean') throw new Error(`${name}: stok durumu geçersiz.`);
      const discount = {};
      if (product.discount != null) {
        if (!globalThis.FuarPricing) throw new Error('İndirim doğrulaması yüklenemedi. Sayfayı yenileyin.');
        const discountError = globalThis.FuarPricing.validate(product);
        if (discountError) throw new Error(`${name}: ${discountError}`);
        discount.discount = structuredClone(product.discount);
      }
      const ordering = {};
      for (const [key, minimum, maximum] of [['sortOrder', 0, 1_000_000], ['bestsellerRank', 1, 5]]) {
        if (!Object.hasOwn(product, key)) continue;
        if (product[key] !== null && (!Number.isInteger(product[key]) || product[key] < minimum || product[key] > maximum)) throw new Error(`${name}: ürün sıralamasını kontrol edin.`);
        ordering[key] = product[key];
      }
      if (ordering.bestsellerRank != null) {
        if (ranks.has(ordering.bestsellerRank)) throw new Error('En çok satan öncelikleri benzersiz olmalı (1–5).');
        ranks.add(ordering.bestsellerRank);
      }
      return {
        id, name, category: product.category, price: Math.round(price * 100) / 100,
        image: photos[0] ?? product.image.trim(), ...(photos.length ? { images: photos } : {}),
        alt: String(product.alt || name).slice(0, 200),
        label: String(product.label || '').slice(0, 80),
        badge: badgeIds.includes(product.badge) ? product.badge : '',
        active: product.active !== false,
        ...(product.inStock === false ? { inStock: false } : {}),
        sharePage: /^urunler\/[a-z\d-]+\.html$/.test(product.sharePage || '') ? product.sharePage : '',
        cover: product.cover === true,
        ...ordering,
        ...discount
      };
    });
    return {
      schema: 1,
      revision: String(catalog.revision || defaultCatalog.revision),
      categories, badges, products,
      ...cartDiscount,
      settings: {
        whatsapp, vat,
        announcement: text(settings.announcement, 'Duyuru metni', 180),
        regions: { tuyap: settings.regions?.tuyap !== false, ifm: settings.regions?.ifm !== false }
      },
      updatedAt: String(catalog.updatedAt || '')
    };
  }

  function read() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      if (saved?.baseRevision === defaultCatalog.revision) return normalize(saved.data);
    } catch { /* Private browsing or an invalid draft falls back to the published catalog. */ }
    return structuredClone(defaultCatalog);
  }

  function draftInfo() {
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw === null) return { hasDraft: false, stale: false, baseRevision: null, updatedAt: null };
      const saved = JSON.parse(raw);
      return { hasDraft: true, stale: saved?.baseRevision !== defaultCatalog.revision, baseRevision: saved?.baseRevision ?? null, updatedAt: saved?.data?.updatedAt || null };
    } catch { return { hasDraft: true, stale: true, baseRevision: null, updatedAt: null, invalid: true }; }
  }

  function getSavedDraft() {
    try {
      const saved = JSON.parse(localStorage.getItem(storageKey));
      return saved?.data ? normalize(saved.data) : null;
    } catch { return null; }
  }

  function rawSavedDraft() {
    try { return localStorage.getItem(storageKey); }
    catch { return null; }
  }

  function recoverSavedDraft() {
    const saved = getSavedDraft();
    if (!saved) throw new Error('Tarayıcı taslağı okunamadı; kurtarma için dışa aktarın.');
    return save(saved);
  }

  function notify(data) {
    for (const listener of listeners) listener(structuredClone(data));
  }

  // Yeni katalog yayınlanınca cihazdaki eski taslak ne açılışı ne de kaydı engeller: silinmeden ayrı bir anahtara yedeklenir
  // (en çok 3), sonra etkin taslak temizlenir. Yedeklenemezse (depolama dolu) etkin taslağa dokunulmaz ve archived:false döner.
  const archiveKey = `${storageKey}:eski-taslaklar`;
  function readArchive() {
    try {
      const list = JSON.parse(localStorage.getItem(archiveKey));
      return Array.isArray(list) ? list.filter(item => item && typeof item.raw === 'string') : [];
    } catch { return []; }
  }
  function writeArchive(list) {
    if (list.length) localStorage.setItem(archiveKey, JSON.stringify(list));
    else localStorage.removeItem(archiveKey);
  }
  function draftEntry(raw, info) {
    let products = null;
    try { products = normalize(JSON.parse(raw).data).products.length; } catch { /* Okunamayan taslak ham haliyle saklanır. */ }
    return { archivedAt: new Date().toISOString(), baseRevision: info.baseRevision, updatedAt: info.updatedAt, products, raw };
  }
  function archiveStaleDraft(isRedundant) {
    const none = { archived: false, dropped: false };
    try {
      const info = draftInfo();
      if (!info.hasDraft || !info.stale) return none;
      const raw = localStorage.getItem(storageKey);
      if (typeof isRedundant === 'function') {
        let saved = null;
        try { saved = normalize(JSON.parse(raw).data); } catch { /* Okunamayan taslak gereksiz sayılmaz. */ }
        if (saved && isRedundant(saved)) {
          localStorage.removeItem(storageKey);
          notify(read());
          return { archived: false, dropped: true };
        }
      }
      let list = [draftEntry(raw, info), ...readArchive()].slice(0, 3);
      for (;;) {
        try { writeArchive(list); break; }
        catch { if (list.length <= 1) return none; list = list.slice(0, -1); }
      }
      localStorage.removeItem(storageKey);
      notify(read());
      return { archived: true, dropped: false };
    } catch { return none; }
  }
  function archivedDrafts() {
    return readArchive().map(({ archivedAt, baseRevision, updatedAt, products }, index) => ({ index, archivedAt, baseRevision, updatedAt, products }));
  }
  function archivedDraftRaw(index = 0) { return readArchive()[index]?.raw ?? null; }
  function getArchivedDraft(index = 0) {
    try {
      const saved = JSON.parse(archivedDraftRaw(index));
      return saved?.data ? normalize(saved.data) : null;
    } catch { return null; }
  }
  function removeArchivedDraft(index = 0) {
    const list = readArchive();
    list.splice(index, 1);
    try { writeArchive(list); } catch { /* Silinemezse yedek yerinde kalır. */ }
  }
  // Yedeği etkin taslak yapar. Etkin taslak varsa kaybolmasın diye önce yedeklere eklenir; hiçbir adımda veri silinmez.
  function recoverArchivedDraft(index = 0) {
    const list = readArchive();
    const saved = list[index] && getArchivedDraft(index);
    if (!saved) throw new Error('Yedeklenen taslak okunamadı; indirip saklayın.');
    const current = localStorage.getItem(storageKey);
    if (current !== null) {
      try { writeArchive([draftEntry(current, draftInfo()), ...list].slice(0, 4)); }
      catch { throw new Error('Tarayıcıda yer yok; önce eski taslağı indirin.'); }
      index += 1;
    }
    const result = save(saved);
    removeArchivedDraft(index);
    return result;
  }

  function save(data) {
    const clean = normalize(data);
    clean.updatedAt = new Date().toISOString();
    try {
      localStorage.setItem(storageKey, JSON.stringify({ baseRevision: defaultCatalog.revision, data: clean }));
    } catch {
      throw new Error('Tarayıcıya kaydedilemedi. Depolama iznini kontrol edin veya daha küçük bir fotoğraf / görsel bağlantısı kullanın.');
    }
    notify(clean);
    return structuredClone(clean);
  }

  function reset() {
    localStorage.removeItem(storageKey);
    const data = structuredClone(defaultCatalog);
    notify(data);
    return data;
  }

  function exportSource(data) {
    const clean = normalize(data);
    for (const product of clean.products) {
      if (!product.image.startsWith('https:')) continue;
      const fallback = defaultCatalog.products.find(item => item.id === product.id)?.image
        || product.images?.find(photo => !photo.startsWith('https:'));
      if (fallback) product.image = fallback;
    }
    clean.revision = `catalog-${Date.now()}`;
    return `window.FUAR_CATALOG = ${JSON.stringify(clean, null, 2)};\n`;
  }

  function assetUrl(path) { return new URL(path, siteBase).href; }
  function formatPrice(value) { return `₺${currency.format(value)}`; }

  function orderUrl(product, data = read()) {
    const fields = ['Fuar adı:', 'Salon / stant no:', 'Alıcı firma:', 'Alıcı adı / telefon:', 'Adet:', 'Kart / çelenk yazısı:'];
    let message = `Merhaba, Fuar Çiçekçim’den ${product.name} (${currency.format(product.price)} TL) siparişi vermek istiyorum.\n\n${fields.join('\n')}`;
    let photo = product.sharePage ? assetUrl(product.sharePage) : '';
    if (!photo && !product.image.startsWith('data:')) photo = assetUrl(product.image);
    if (photo) message += `\n\nÜrün fotoğrafı: ${photo}`;
    return `https://wa.me/${data.settings.whatsapp}?text=${encodeURIComponent(message)}`;
  }

  window.addEventListener('storage', event => {
    if (event.key === storageKey || event.key === null) notify(read());
  });

  window.FuarStore = Object.freeze({
    read, save, reset, exportSource, validateImage, normalize, formatPrice, assetUrl, orderUrl,
    maxProductPhotos, productPhotos, productPhotoPath,
    parseSource, draftInfo, getSavedDraft, rawSavedDraft, recoverSavedDraft, archiveStaleDraft, archivedDrafts, archivedDraftRaw, getArchivedDraft, removeArchivedDraft, recoverArchivedDraft, hasManagedRanking, bestsellerRank, homeOrder,
    defaults: () => structuredClone(defaultCatalog),
    subscribe(callback) { listeners.add(callback); return () => listeners.delete(callback); }
  });
})();
