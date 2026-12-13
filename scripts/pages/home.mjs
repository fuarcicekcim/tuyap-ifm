import { SITE, DELIVERY, PRICING, FAIR_DAYS, CONTACT, VENUES } from '../../src/config/site-settings.js';
import { esc, icon, trRange } from '../lib/html.mjs';
import { card } from './products.mjs';
import { graph, businessNode, faqNode } from '../lib/seo.mjs';
import { page, waLink } from '../lib/layout.mjs';
import { CATEGORIES, stockLast } from '../lib/catalog.mjs';
import { homeProductOrder } from '../lib/catalog-release.mjs';
import { googleReviews } from '../lib/blocks.mjs';

// Hero v3 (3 Aralık 2026): masaüstü 2:1 yatay, telefon 9:16 dikey; ikisi de aynı sahne (calismalar/hero-v3-2026-12-03).
const HERO_DESKTOP = '/assets/hero/hero-v3-masaustu';
const HERO_MOBILE = '/assets/hero/hero-v3-mobil';
const HERO_DESKTOP_SRCSET = `${HERO_DESKTOP}-1400.webp 1400w, ${HERO_DESKTOP}.webp 2400w`;
const HERO_MOBILE_SRCSET = `${HERO_MOBILE}-640.webp 640w, ${HERO_MOBILE}.webp 1170w`;
const HERO_IMAGE_SIZES = '100vw';
const HERO_MOBILE_MEDIA = '(max-width: 767px)';

function hero() {
  return `
<section class="hero" aria-labelledby="hero-baslik" data-hero>
  <div class="hero__stage">
    <div class="hero__scene is-active" data-scene="0">
      <picture>
        <source media="${HERO_MOBILE_MEDIA}" srcset="${HERO_MOBILE_SRCSET}" sizes="${HERO_IMAGE_SIZES}" width="1170" height="2079">
        <img src="${HERO_DESKTOP}.webp" srcset="${HERO_DESKTOP_SRCSET}" sizes="${HERO_IMAGE_SIZES}" width="2400" height="1200"
          alt="TÜYAP ve İFM afişli, Fuar Çiçekçim bankolu fuar standında firma adlı şeritlerle açılış çelengi, orkide, lilyum buketi, antoryum, benjamin ve saksı bitkileri" fetchpriority="high" decoding="async">
      </picture>
    </div>
  </div>

  <div class="wrap hero__inner">
    <div class="hero__copy">
      <h1 id="hero-baslik" class="sr-only">TÜYAP ve İFM’de standa çiçek gönderin.</h1>
      <div class="hero__cta">
        <a class="shiny hero__catalog" href="#urunler" data-track-location="hero-cta"><span>${icon('shopping-bag')}Çiçekleri ve fiyatları gör</span></a>
        <a class="shiny hero__wa" href="${waLink()}" target="_blank" rel="noopener" data-track="whatsapp_click" data-track-location="hero-cta"><span><img class="wa3d" src="/assets/icons/whatsapp-3d.webp" width="96" height="96" alt="" decoding="async">WhatsApp’la sipariş</span></a>
      </div>
    </div>
  </div>
</section>`;
}

// Aktif fuar kartı: hero'da değil, ürün listesinin altındaki ayrı bölümde (masaüstü ve mobil).
function nextFair(titleId) {
  const venue = VENUES.find((v) => v.id === FAIR_DAYS.activeFairVenue);
  const mon = new Intl.DateTimeFormat('tr-TR', { month: 'long', timeZone: 'Europe/Istanbul' });
  const days = FAIR_DAYS.days;
  const first = days[0];
  const last = days[days.length - 1];
  return `<div class="hero__fair" role="group" aria-labelledby="${titleId}">
        <p class="hero__fair-date" aria-label="${trRange(days)} ${first.slice(0, 4)}"><strong>${Number(first.slice(8))}–${Number(last.slice(8))}</strong><span>${esc(mon.format(new Date(`${first}T12:00:00+03:00`)))}</span></p>
        <div class="hero__fair-body">
          <small>Sıradaki fuar · ${esc(venue.short)}</small>
          <h2 id="${titleId}">${esc(FAIR_DAYS.activeFairName)}</h2>
          <p class="hero__fair-links"><button type="button" data-drawer-open data-fair="${esc(FAIR_DAYS.activeFairName)}" data-venue="${esc(venue.name)}" data-track-location="home-fair" aria-label="${esc(FAIR_DAYS.activeFairName)} için sipariş ver" title="Bu fuar için sipariş"><span class="hero__fair-action-label">Bu fuar için sipariş</span><span class="hero__fair-action-compact" aria-hidden="true">Sipariş ver</span>${icon('arrow-right', 'icon hero__fair-arrow')}${icon('shopping-bag', 'icon hero__fair-bag')}</button><a href="${FAIR_DAYS.activeFairPage}">Fuar sayfası</a></p>
        </div>
        ${fairBadge()}
      </div>`;
}

// Fuarın resmî logoları varsa onlar, yoksa (telefonda gizlenen "Fuar sayfası" bağlantısının yerine) aynı yerde metin bağlantı.
function fairBadge() {
  const logos = FAIR_DAYS.logos || [];
  if (!logos.length) {
    return `<a class="hero__fair-logos hero__fair-logos--link" href="${FAIR_DAYS.activeFairPage}" aria-label="${esc(FAIR_DAYS.activeFairName)} sayfası">Fuar sayfası${icon('arrow-up-right')}</a>`;
  }
  return `<a class="hero__fair-logos" href="${FAIR_DAYS.activeFairPage}" aria-label="${esc(FAIR_DAYS.activeFairName)} sayfası">
          ${logos.map((l) => `<img src="${esc(l.src)}" width="${l.width}" height="${l.height}" alt="${esc(l.alt)}" decoding="async">`).join('\n          ')}
        </a>`;
}


// variant: 'desktop' (hero altı şerit, ≥1024 px), 'card' (ürün listesinin altındaki kart, her genişlikte).
// Mobilde başlığın altındaki kart 1 Aralık 2026'da kaldırıldı (kullanıcı isteği): aynı kart ürünlerden sonra zaten var.
function trust(variant = 'desktop') {
  const isCard = variant === 'card';
  const titleId = isCard ? 'neden-baslik-urunler' : 'neden-baslik';
  const items = [
    ['zap', `${DELIVERY.minutes} dakikada standa teslimat`, 'TÜYAP ve İFM'],
    ['camera', 'Teslimatta fotoğraf onayı', 'WhatsApp üzerinden'],
    ['receipt-text', 'Kurumsal e-Fatura', 'Şirket bilgilerinize düzenlenir'],
    ['leaf', 'Doğrudan seradan', 'Taze ve bakımlı bitkiler'],
  ];
  return `
<section class="trust${isCard ? ' trust--card' : ' trust--desktop'}" aria-labelledby="${titleId}">
  <div class="${isCard ? 'trust__inner' : 'wrap trust__inner'}">
    <h2 class="trust__title" id="${titleId}">Neden Fuar <em>Çiçekçim?</em></h2>
    <ul class="trust__list">
      ${items.map(([ic, t, s]) => `<li class="trust__item"><span class="trust__icon">${icon(ic)}</span><span class="trust__text"><strong>${esc(t)}</strong><small>${esc(s)}</small></span></li>`).join('')}
    </ul>
  </div>
</section>`;
}


function fairOffer() {
  const venue = VENUES.find(v => v.id === FAIR_DAYS.activeFairVenue);
  return `
<aside class="fair-offer" data-fair-offer aria-labelledby="fair-offer-title" data-lenis-prevent hidden>
  <div class="fair-offer__panel">
    <button class="fair-offer__close" type="button" data-fair-offer-close aria-label="Kampanya kartını kapat">${icon('x')}</button>
    <img class="fair-offer__art" src="/assets/hero/fuar-kampanyasi.webp" width="768" height="402" loading="lazy" decoding="async" alt="">
    <div class="fair-offer__content">
      <p class="eyebrow">${esc(venue.short)} · ${esc(trRange(FAIR_DAYS.days))}</p>
      <h2 id="fair-offer-title">Fuara özel <em>çifte indirim</em></h2>
      <ul class="fair-offer__rates">
        <li><strong>%15</strong><span>Tüm çiçeklerde indirim</span></li>
        <li><strong>+ %5</strong><span>Sepette ek indirim</span></li>
      </ul>
      <a class="btn fair-offer__cta" href="#urunler" data-fair-offer-catalog>Çiçekleri keşfet${icon('arrow-right')}</a>
    </div>
  </div>
</aside>`;
}

// Sekme çipindeki ürün sayısı: derlemede katalogdan, sayfada ise aramaya göre catalog.js yeniden hesaplar.
const tabCount = (list, id) => (id === 'all' ? list.length : id === 'vip' ? list.filter((p) => p.vip).length : list.filter((p) => p.category === id).length);

function products(catalog) {
  const tabs = [['all', 'Tümü'], ...CATEGORIES.map((c) => [c.id, c.name]), ['vip', 'VİP']];
  return `
<section class="section products" id="urunler" aria-labelledby="urunler-baslik">
  ${fairOffer()}
  <div class="wrap">
    <h2 class="sr-only" id="urunler-baslik">Fuar çiçekleri ve fiyatları</h2>
    <div class="catalog-bar">
      <form class="catalog-search" role="search" action="#urunler" data-search-form>
        <label class="sr-only" for="urun-ara">Ürün ara</label>
        ${icon('search', 'icon catalog-search__icon')}
        <input class="catalog-search__input" id="urun-ara" type="search" name="q" placeholder="Ürün ara: Benjamin, orkide, yucca…" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search" maxlength="60" data-search>
        <button class="catalog-search__clear" type="button" aria-label="Aramayı temizle" data-search-clear hidden>${icon('x')}</button>
      </form>
      <a class="strip__link catalog-bar__guide" href="/fuar-cicekcisi.html">Fuar çiçeği seçimi ve sipariş rehberi ${icon('arrow-up-right')}</a>
      <div class="filters" role="group" aria-label="Kategoriye göre filtrele">
        ${tabs.map(([id, name], i) => `<button class="filters__tab" type="button" aria-pressed="${i === 0}" data-filter="${id}"><span>${esc(name)}</span><span class="filters__count" data-count>${tabCount(catalog.products, id)}</span></button>`).join('')}
      </div>
      <p class="catalog-status" role="status" aria-live="polite" data-search-status></p>
    </div>
    <div class="grid" data-grid>
      ${stockLast(homeProductOrder(catalog.products)).map(card).join('')}
    </div>
    <div class="catalog-empty" data-search-empty hidden>
      <p class="catalog-empty__title" data-empty-title></p>
      <p class="catalog-empty__text">Yazımı değiştirmeyi deneyebilir ya da tüm ürünlere göz atabilirsiniz. Aradığınız çiçek listede yoksa WhatsApp’tan yazın, size yardımcı olalım.</p>
      <div class="catalog-empty__actions">
        <button class="btn" type="button" data-search-reset>Tüm ürünleri göster</button>
        <a class="btn btn--wa" href="${waLink('Merhaba, sitede aradığım çiçeği bulamadım, yardımcı olur musunuz?')}" target="_blank" rel="noopener" data-track="whatsapp_click" data-track-location="catalog-empty">${icon('message-circle')}WhatsApp’tan sorun</a>
      </div>
    </div>
    <div class="grid-more"><button class="btn btn--ghost" type="button" data-more hidden>Daha fazla göster</button></div>
    ${trust('card')}
  </div>
</section>`;
}

// Müşteri logoları: sürekli kayan şerit (kullanıcının verdiği gerçek müşteri logoları).
const CLIENTS = [
  ['aker-asansor', 'Aker Asansör', 171, 160],
  ['mp-plastik', 'MP Plastik', 209, 160],
  ['saha-asansor', 'Saha Asansör', 422, 160],
  ['temapol', 'Temapol Polimer Plastik', 143, 160],
  ['arsanmak-makina', 'Arsanmak Makina', 480, 134],
  ['deniz-plastik', 'Deniz Plastik', 258, 160],
  ['akko-makina', 'AKKO Makina', 480, 99],
  ['pnr-plastik-elektrik', 'PNR Plastik & Elektrik', 403, 160],
  ['alucorex', 'Alucorex', 262, 160],
];

function clients() {
  // Kare ve geniş logolar göz kararı eşit büyüklükte görünsün: yükseklik en-boy oranına göre ayarlanır.
  const logo = ([file, name, w, h], hidden) => `<li style="--k:${Math.min(1, 1.6 * Math.pow(w / h, -0.45)).toFixed(2)}"><img src="/assets/musteriler/${file}.webp" width="${w}" height="${h}" alt="${hidden ? '' : esc(name)}" loading="lazy" decoding="async"></li>`;
  // Beş eşit grup tek bir rayda ilerler (bir grup genişliği kadar kayar): şerit 4K ekranı bile aşar, boşluk kalmaz.
  // Görsel kopyalar ekran okuyuculardan gizlenir.
  return `
<section class="clients" aria-labelledby="musteri-baslik" data-clients>
  <div class="wrap clients__head">
    <p class="clients__title" id="musteri-baslik">Referanslarımız</p>
  </div>
  <div class="clients__marquee">
    <div class="clients__track">
      <ul class="clients__group">${CLIENTS.map((c) => logo(c, false)).join('')}</ul>
      ${[1, 2, 3, 4].map(() => `<ul class="clients__group" aria-hidden="true">${CLIENTS.map((c) => logo(c, true)).join('')}</ul>`).join('')}
    </div>
  </div>
</section>`;
}

function corporate() {
  return `
<section class="corporate" id="kurumsal" aria-labelledby="kurumsal-baslik">
  <div class="wrap corporate__grid">
    <div>
      <p class="eyebrow">Kurumsal siparişler</p>
      <h2 id="kurumsal-baslik" data-split>Birden fazla stand, birden fazla gün, <em>tek sipariş.</em></h2>
    </div>
    <div class="corporate__copy" data-reveal>
      <p>Bayilerinize, iş ortaklarınıza veya kendi standlarınıza aynı anda çiçek gönderecekseniz ürünleri sepete ekleyin; sepette her ürünün altına ayrı salon, stant, teslim alacak firma ve şerit yazısı girin. Tüm siparişler için tek kurumsal e-Fatura düzenlenir.</p>
      <div class="corporate__ctas">
        <button class="btn" type="button" data-drawer-open data-track-location="corporate">${icon('shopping-bag')}Siparişi Başlat</button>
        <a class="btn btn--ghost" href="/teklif.html" data-track="corporate_quote_click" data-track-location="corporate">${icon('file-text')}Kurumsal Teklif Al</a>
      </div>
    </div>
  </div>
</section>`;
}

function steps() {
  const list = [
    ['Ürünü ve şerit yazısını seçin', 'Çelenk, orkide veya aranjmanı sepete ekleyin. Firma adınızı ve mesajınızı yazın; şerit önizlemesini anında görün.'],
    ['WhatsApp’ta onaylayın', `Sipariş özetiniz WhatsApp’a düzenli bir mesaj olarak düşer. Stok ve teslim saatini teyit eder, ödemeyi aynı yazışmada netleştiririz.`],
    ['Standa teslim edelim', `Onaydan itibaren ${DELIVERY.minutes} dakikada salon ve stant numarasına teslim ederiz. Teslimat fotoğrafı WhatsApp’tan size iletilir.`],
  ];
  return `
<section class="section section--dark steps" id="nasil-calisir" aria-labelledby="adim-baslik">
  <div class="wrap">
    <div class="section-head section-head--dark">
      <p class="eyebrow">Nasıl çalışıyoruz</p>
      <h2 id="adim-baslik" data-split>Üç adımda <em>standda.</em></h2>
    </div>
    <ol class="steps__list">
      ${list.map(([t, d], i) => `<li class="steps__item" data-reveal><span class="steps__num">0${i + 1}</span><h3>${esc(t)}</h3><p>${esc(d)}</p></li>`).join('')}
    </ol>
    <div class="steps__cta"><button class="btn btn--gold" type="button" data-drawer-open data-track-location="steps" data-magnetic>${icon('shopping-bag')}Sipariş Oluştur</button></div>
  </div>
</section>`;
}

export const FAQ = [
  ['Teslimat ne kadar sürer?', `TÜYAP ve İFM’ye sipariş onayından itibaren ${DELIVERY.minutes} dakikada standa teslim ederiz. Süre sipariş onayından başlar; ürünün stokta ve fuar girişinin uygun olması gerekir. Fuar günleri için saat aralığı da seçebilirsiniz.`],
  ['Hangi fuar merkezlerine teslimat yapıyorsunuz?', `${VENUES.map((v) => `${v.name} (${v.district})`).join(' ve ')}. Siparişte teslim edilecek standın salon ve stant numarasını yazmanız yeterlidir; kendi standınız da olabilir, müşterinizin veya iş ortağınızın standı da.`],
  ['Fiyatlara teslimat dahil mi?', 'TÜYAP ve İFM’ye standa teslimat fiyata dahildir.'],
  ['Ödemeyi nasıl yapıyorum?', 'Sitede online ödeme alınmaz. Sipariş özetiniz WhatsApp’a iletilir; ödeme yöntemi ve onay aynı yazışmada netleşir.'],
  ['Kurumsal fatura kesiyor musunuz?', 'Evet. Firma ünvanı, vergi dairesi ve vergi numaranızı sipariş sırasında veya WhatsApp’tan paylaştığınızda kurumsal e-Fatura düzenleriz.'],
  ['Şeride ne yazabilirim?', 'Firma adınızı ve kısa bir mesajı (ör. “İyi Fuarlar”, “Hayırlı Olsun”) yazabilirsiniz. Türkçe karakterler doğru basılır; yazıyı sipariş sırasında şerit önizlemesinde görürsünüz.'],
  ['Teslim edildiğini nasıl bileceğim?', 'Teslimattan sonra ürünün standdaki fotoğrafını WhatsApp’tan gönderiyoruz.'],
];

function faq() {
  return `
<section class="section faq" id="sss" aria-labelledby="sss-baslik">
  <div class="wrap faq__grid">
    <div class="section-head">
      <p class="eyebrow">Sık sorulan sorular</p>
      <h2 id="sss-baslik" data-split>Sipariş vermeden <em>önce.</em></h2>
      <p class="section-head__lead">Cevabını bulamadığınız bir soru mu var? WhatsApp’tan yazın, hemen yanıtlayalım. Fuar merkezine göre ayrıntılar: <a href="${VENUES[0].page}">TÜYAP çiçekçi</a>, <a href="${VENUES[1].page}">İFM çiçekçi</a> ve <a href="/fuar-cicekcisi.html">fuar çiçekçi</a> sayfalarımızda.</p>
      <a class="btn btn--wa" href="${waLink('Merhaba, fuar çiçeği siparişi hakkında bir sorum var.')}" target="_blank" rel="noopener" data-track="whatsapp_click" data-track-location="faq">${icon('message-circle')}Soru Sorun</a>
    </div>
    <div class="faq__list">
      ${FAQ.map(([q, a]) => `<details class="faq__item"><summary>${esc(q)}${icon('plus', 'icon faq__icon')}</summary><p>${esc(a)}</p></details>`).join('')}
    </div>
  </div>
</section>`;
}

function schema() {
  return graph(
    businessNode(),
    { '@type': 'WebSite', '@id': `${SITE.url}/#site`, url: `${SITE.url}/`, name: SITE.name, inLanguage: 'tr-TR', publisher: { '@id': `${SITE.url}/#isletme` } },
    faqNode(FAQ),
  );
}

export function home(catalog) {
  return page({
    path: '/',
    title: 'Fuar Çiçekçim | TÜYAP ve İFM Fuar Çiçekçisi, Standa Teslim',
    description: `TÜYAP ve İFM fuar standlarına açılış çelengi, şeritli VIP orkide, stant aranjmanı ve saksı bitkisi. ${DELIVERY.promise}, fotoğraflı onay ve kurumsal e-Fatura.`,
    preload: `<link rel="preload" as="image" href="${HERO_MOBILE}.webp" imagesrcset="${HERO_MOBILE_SRCSET}" imagesizes="${HERO_IMAGE_SIZES}" media="${HERO_MOBILE_MEDIA}" fetchpriority="high">`
      + `<link rel="preload" as="image" href="${HERO_DESKTOP}.webp" imagesrcset="${HERO_DESKTOP_SRCSET}" imagesizes="${HERO_IMAGE_SIZES}" media="(min-width: 768px)" fetchpriority="high">`,
    jsonld: schema(),
    body: hero()
      + googleReviews('home') + products(catalog) + trust()
      + `<div class="home-fair" data-fair-until="${FAIR_DAYS.days.at(-1)}"><div class="wrap">${nextFair('fuar-baslik')}</div></div>`
      + clients() + corporate() + steps() + faq(),
  });
}
