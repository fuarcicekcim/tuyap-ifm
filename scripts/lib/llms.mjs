import { SITE, CONTACT, DELIVERY, PRICING, VENUES } from '../../src/config/site-settings.js';

// /llms.txt — yapay zekâ asistanları ve arama motorları için sitenin kısa, doğrulanmış özeti (llmstxt.org biçimi).
// Olgusal bilgi yalnızca ayar dosyasından (src/config/site-settings.js) gelir; sayfa başlık ve açıklamaları üretilen HTML'den okunur,
// böylece elle güncellenmesi gerekmez. Fiyat yazılmaz: kampanyayla değişir; güncel fiyat ürün sayfasında.

const decode = (s = '') => s.replace(/&quot;/g, '"').replace(/&#39;|&#x27;/g, '’').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const strip = (t) => decode(t).replace(/\s*[|–-]\s*Fuar Çiçekçim\s*$/u, '').trim();
const meta = (html) => ({
  title: strip(/<title>([\s\S]*?)<\/title>/.exec(html)?.[1] || ''),
  description: decode(/<meta name="description" content="([^"]*)"/.exec(html)?.[1] || '').trim(),
});
const url = (rel) => `${SITE.url}/${rel.replace(/index\.html$/, '')}`;

const SERVICE_PAGES = [
  'fuar-cicekcisi.html', 'tuyap-fuar-cicekcisi.html', 'ifm-fuar-cicekcisi.html', 'fuar-paketleri.html', 'hizmetler.html',
  'teklif.html', 'teslimat-sureci.html', 'sss.html', 'fuar-takvimi.html', 'hakkimizda.html', 'iletisim.html',
];

export function llmsTxt(pages, today) {
  const info = (rel) => meta(pages[rel] || '');
  const line = (rel, label) => {
    const m = info(rel);
    return `- [${label || m.title}](${url(rel)})${m.description ? `: ${m.description}` : ''}`;
  };
  const group = (prefix) => Object.keys(pages).filter((r) => r.startsWith(prefix) && !r.endsWith('/index.html')).sort();
  const venues = VENUES.map((v) => v.name).join(' ile ');

  return `# ${SITE.name}

> ${SITE.name}, İstanbul'da ${venues} fuar standlarına açılış çelengi, şeritli orkide, stant aranjmanı ve saksı bitkisi teslim eden kurumsal bir çiçekçidir. ${DELIVERY.promiseLong}. Teslimattan sonra ürünün standdaki fotoğrafı gönderilir; kurumsal e-Fatura kesilir.

## Temel bilgiler

- İşletme türü: çiçekçi (fuar ve kurumsal etkinlik odaklı); hizmet verilen yerler: ${VENUES.map((v) => `${v.name} (${v.district})`).join('; ')}.
- Adres: ${SITE.addressLine}
- Telefon ve WhatsApp: ${CONTACT.phoneDisplay} (7/24)
- E-posta: ${CONTACT.email}
- Teslimat: ${DELIVERY.promise}. ${DELIVERY.condition} ${PRICING.deliveryIncluded}
- Fiyat esası: ${PRICING.priceBasis}. ${PRICING.paymentNote} Sitede online ödeme yoktur; sipariş WhatsApp'a ve e-postaya iletilir.
- Dil: Türkçe.

## Hizmet sayfaları

${[...new Set(['index.html', ...SERVICE_PAGES])].filter((r) => pages[r]).map((r) => line(r, r === 'index.html' ? 'Ana sayfa' : undefined)).join('\n')}

## Ürün kategorileri

${group('kategori/').map((r) => line(r)).join('\n')}

## Rehberler

${group('blog/').map((r) => line(r)).join('\n')}

## Ürün sayfaları

Her ürün sayfasında fotoğraf, ölçü, açıklama ve güncel fiyat bulunur; fiyatlar kampanyaya göre değişir, bu yüzden burada yazılmamıştır.

${group('urunler/').map((r) => `- [${info(r).title}](${url(r)})`).join('\n')}

## Notlar

- Fuar tarihleri organizatörlerin (TÜYAP, İFM) duyurularına dayanır ve değişebilir; sipariş sırasında teyit edilir. Takvim: ${url('fuar-takvimi.html')}
- Bu dosya her site derlemesinde yeniden üretilir. Son üretim: ${today}.
`;
}
