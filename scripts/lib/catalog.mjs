import '../../catalog-pricing.js';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';
import { parseCatalogSource, validateCatalog, sourceSha256, localImagePath } from './catalog-release.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

// products-data.js kategori kimlikleri → yeni sitedeki kategori adları (kullanıcı kararı 2026-11-17).
// Mevcut web adresleri (slug) değişmez. Ferforje/ayaklı ürünler veride 'wreaths' altında; sitede ayrı 'Ferforje Aranjman' kategorisinde gösterilir.
export const CATEGORIES = [
  { id: 'ferforje', slug: 'ferforje-aranjman', name: 'Ferforje Aranjman' },
  { id: 'arrangements', slug: 'stant-aranjmani', name: 'Aranjmanlar' },
  { id: 'plants', slug: 'saksi-bitkisi', name: 'Saksı Bitkileri' },
  { id: 'orchids', slug: 'vip-orkide', name: 'Orkideler' },
  { id: 'wreaths', slug: 'acilis-fuar-celengi', name: 'Fuar Çelengi' },
];

// VİP eşiği ile stok/kategori sıralaması tarayıcıdaki canlı katalog katmanıyla paylaşılır (tek kaynak): src/shared/product-order.js
import { VIP_MIN_PRICE } from '../../src/shared/product-order.js';
export { VIP_MIN_PRICE, stockLast, categoryDisplayOrder } from '../../src/shared/product-order.js';

const displayCategory = (p) => (p.category === 'wreaths' && /ferforje|ayaklı/i.test(p.name) ? 'ferforje' : p.category);

export const categoryOf = (id) => CATEGORIES.find((c) => c.id === id);

export function loadFairs(today = globalThis.FuarPricing.today()) {
  const ctx = { window: {} };
  vm.runInNewContext(fs.readFileSync(path.join(ROOT, 'fairs-data.js'), 'utf8'), ctx);
  const data = ctx.window.FUAR_TAKVIMI;
  const fairs = data.fairs.filter((f) => f.end >= today).sort((a, b) => a.start.localeCompare(b.start));
  return { updatedAt: data.updatedAt, venues: data.venues, fairs, allFairs: data.fairs, today };
}

export function loadCatalog(root = ROOT) {
  const source = fs.readFileSync(path.join(root, 'products-data.js'), 'utf8');
  const data = validateCatalog(parseCatalogSource(source), { root, checkFiles: true, allowEmbedded: false });
  const managedRanking = data.products.some((product) => Object.hasOwn(product, 'bestsellerRank'));
  const badges = Object.fromEntries((data.badges || []).map((b) => [b.id, b.name]));
  const today = globalThis.FuarPricing.today();
  const cartDiscount = data.cartDiscount ?? null;
  const allProducts = data.products
    .map((p) => {
      const inStock = p.inStock !== false;
      const available = p.active !== false && inStock;
      const current = available ? globalThis.FuarPricing.resolve(p, today) : { price: p.price, discount: null };
      const relative = localImagePath(p.image);
      const baseImage = `/${relative}`;
      const images = (p.images || [p.image]).map((photo) => {
        const local = localImagePath(photo);
        return local ? `/${local}` : photo;
      });
      const image = images[0];
      const hasShare = image === baseImage && relative === `assets/products/${p.id}.webp`
        && fs.existsSync(path.join(root, 'assets/share', `${p.id}.jpg`));
      return {
        id: p.id,
        name: p.name,
        category: displayCategory(p),
        categoryName: categoryOf(displayCategory(p))?.name || p.label,
        vip: Number(p.price) >= VIP_MIN_PRICE,
        price: current.price,
        basePrice: p.price,
        discount: available ? p.discount ?? null : null,
        activeDiscount: current.discount,
        cartDiscount: available ? cartDiscount : null,
        image, images, baseImage,
        shareImage: hasShare ? `/assets/share/${p.id}.jpg` : image,
        alt: p.alt,
        badge: p.badge ? badges[p.badge] || '' : '',
        badgeId: p.badge || '',
        page: '/' + (p.sharePage || `urunler/${p.id}.html`).replace(/^\//, ''),
        active: p.active !== false,
        inStock,
        ...(Object.hasOwn(p, 'sortOrder') ? { sortOrder: p.sortOrder } : {}),
        ...(managedRanking ? { bestsellerRank: p.bestsellerRank ?? null } : {}),
      };
    })
    .sort((a, b) => b.price - a.price);
  const products = allProducts.filter((p) => p.active);
  return { revision: data.revision, source, sourceSha256: sourceSha256(source), vat: data.settings?.vat ?? 20, cartDiscount, products, allProducts, raw: data };
}
