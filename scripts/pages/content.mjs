import { SITE, CONTACT, DELIVERY, PRICING, VENUES } from '../../src/config/site-settings.js';
import { esc, icon, trRange } from '../lib/html.mjs';
import { page, waLink } from '../lib/layout.mjs';
import { graph, businessNode, breadcrumbNode, faqNode, abs } from '../lib/seo.mjs';
import { pageHero, facts, prose, orderAside, productStrip, faqBlock, fairList, ctaBand, googleReviews } from '../lib/blocks.mjs';
import { CATEGORIES, categoryDisplayOrder } from '../lib/catalog.mjs';

const TUYAP = VENUES.find((v) => v.id === 'tuyap');
const IFM = VENUES.find((v) => v.id === 'ifm');
const M = DELIVERY.minutes;
const FAIR_FLORIST_PATH = '/fuar-cicekcisi.html';
const FAST_STAND_DELIVERY = `Stok ve fuar girişi uygunsa sipariş onayından itibaren ${M} dakikada standa teslim ediyoruz.`;

// Her kategoriden en premium iki ürün: "en çok satan" iddiası olmadan öneri.
export const picks = (catalog, per = 2) => CATEGORIES.flatMap((c) => catalog.products.filter((p) => p.category === c.id).slice(0, per));

// Avrasya fuar sayfası şeridi: yalnızca en pahalılar art arda dizilmesin diye kurumsal standlara yakışan premium ürünler,
// "En çok satan" etiketliler ve uygun fiyatlılar aralarına serpiştirilir (B = en çok satan, P = premium, A = uygun).
// Havuzlar katalog verisinden çıkar: sıralama/etiket/fiyat değişince derlemede kendiliğinden güncellenir.
const AVRASYA_PATTERN = ['B', 'P', 'A', 'B', 'P', 'B', 'A', 'P', 'B', 'A', 'P', 'B'];
export function avrasyaPicks(catalog, pattern = AVRASYA_PATTERN) {
  const sellable = catalog.products.filter((p) => p.active !== false && p.inStock !== false);
  const best = sellable.filter((p) => p.badgeId === 'best-seller').sort((a, b) => (a.bestsellerRank ?? 99) - (b.bestsellerRank ?? 99));
  const rest = sellable.filter((p) => !best.includes(p));
  const premium = rest.filter((p) => p.price >= 7000 && ['ferforje', 'wreaths', 'orchids'].includes(p.category)).sort((a, b) => b.price - a.price);
  // Uygun fiyatlılar: kategorilere dağılsın (orkide, çelenk, aranjman) ve her kategoride en uygun fiyatlı önce gelsin.
  const cheap = ['orchids', 'wreaths', 'arrangements'].map((c) => rest.filter((p) => p.category === c && p.price <= 4300).sort((a, b) => a.price - b.price));
  const affordable = Array.from({ length: Math.max(...cheap.map((l) => l.length)) }, (_, i) => cheap.map((l) => l[i])).flat().filter(Boolean);
  const pools = { B: best, P: premium, A: affordable };
  const picked = [];
  for (const slot of pattern) {
    const next = pools[slot].find((p) => !picked.includes(p));
    if (next) picked.push(next);
  }
  // Bir havuz yetmezse kalan yerler diğer ürünlerle (pahalıdan ucuza) tamamlanır.
  for (const p of rest) if (picked.length < pattern.length && !picked.includes(p)) picked.push(p);
  return picked;
}

const webPage = (path, name, description) => ({ '@type': 'WebPage', '@id': abs(path), url: abs(path), name, description, inLanguage: 'tr-TR', isPartOf: { '@id': `${SITE.url}/#site` }, about: { '@id': `${SITE.url}/#isletme` } });

function landing({ path, title, description, crumbs, hero, factsList, reviews, sections, aside, featured, strip, fairs, faq, cta, drawerDefaults, service }) {
  const pageNode = webPage(path, title, description);
  const serviceNode = service && {
    '@type': 'Service',
    '@id': `${pageNode.url}#hizmet`,
    url: pageNode.url,
    name: service.name,
    serviceType: 'Fuar standına çiçek teslimatı',
    provider: pageNode.about,
    areaServed: service.venues.map((venue) => ({ '@type': 'Place', name: venue.name })),
  };
  if (serviceNode) pageNode.mainEntity = { '@id': serviceNode['@id'] };
  return page({
    path, title, description, drawerDefaults,
    jsonld: graph(businessNode(), pageNode, breadcrumbNode(crumbs), serviceNode, faq && faqNode(faq)),
    body: pageHero({ ...hero, crumbs }) + (factsList ? facts(factsList) : '') + (reviews ? googleReviews(reviews) : '') + (featured || '') + prose(sections, aside ?? orderAside()) + (strip || '') + (fairs || '') + (faq ? faqBlock(faq) : '') + ctaBand(cta),
  });
}

/* ---------------- TÜYAP ---------------- */
const TUYAP_CATALOG = 'tuyap-urunler';

function tuyapProducts(catalog) {
  const available = categoryDisplayOrder(catalog.products.filter((p) => p.inStock !== false));
  return ['orchids', 'wreaths', 'plants', 'ferforje'].map((category) => available.find((p) => p.category === category)).filter(Boolean);
}
export function tuyap(catalog, fairData) {
  const faq = [
    ['TÜYAP’a çiçek göndermek için hangi bilgiler gerekir?', 'Fuar adı, salon ve stant numarası, teslim alacak firma ve bir telefon numarası yeterlidir. Şerit yazısını da siparişte belirtirsiniz.'],
    ['TÜYAP’a çiçek ne kadar sürede ulaşır?', `${FAST_STAND_DELIVERY} Esenyurt’tan TÜYAP’a yol süremiz yaklaşık 5 dakikadır.`],
    ['Kurulum gününde teslimat yapıyor musunuz?', 'Evet. Fuar açılışından önceki kurulum gününde veya açılış sabahı standa teslim edebiliriz; saat aralığını siparişte seçersiniz.'],
    ['TÜYAP teslimatı için ayrıca ücret ödüyor muyum?', `Hayır. TÜYAP’a standa teslimat ürün fiyatına dahildir.`],
    ['Fuar boyunca çiçekler solarsa ne oluyor?', 'Fuar süresince solan çiçekleri değiştiriyoruz. WhatsApp hattından yazmanız yeterli.'],
    ['TÜYAP yakınındaki otellere de gönderiyor musunuz?', 'Evet. Fuar katılımcılarının konakladığı otellere karşılama çiçeği ve orkide gönderebiliyoruz; otel adı ve misafir adını yazın.'],
    ['TÜYAP’taki hangi fuarlara çiçek gönderiyorsunuz?', 'TÜYAP Fuar ve Kongre Merkezi’nde düzenlenen fuarlardaki standlara teslimat yapıyoruz. Yaklaşan fuarları bu sayfadaki listede ve fuar takvimimizde görebilirsiniz.'],
    ['TÜYAP için gece veya hafta sonu sipariş verebilir miyim?', 'Evet. Sipariş hattımız 7/24 açıktır; WhatsApp’tan veya sitedeki sipariş çekmecesinden her saatte yazabilirsiniz.'],
    ['Şeride firma logosu basılabilir mi?', 'Evet. Şeride firma logonuzu bastırabilir, yazıyı Türkçe, İngilizce veya iki dilli hazırlatabilirsiniz.'],
  ];
  const venueFairs = fairData.fairs.filter((f) => f.venue === 'tuyap' || f.venue === 'both');
  const next = venueFairs.find((f) => f.start > fairData.today);
  const products = tuyapProducts(catalog);
  const catalogAnchor = products.length ? TUYAP_CATALOG : undefined;
  return landing({
    path: TUYAP.page,
    title: 'TÜYAP Çiçekçi | TÜYAP Fuarına Çiçek Gönder – Fuar Çiçekçim',
    description: 'TÜYAP Fuar ve Kongre Merkezi’nde standa orkide, açılış çelengi ve saksı bitkisi teslimatı. Kurulum günü veya açılış sabahı için sipariş verin.',
    service: { name: 'TÜYAP standına çiçek teslimatı', venues: [TUYAP] },
    drawerDefaults: { venue: TUYAP.id, fairName: '', days: null, catalogAnchor },
    crumbs: [['Ana sayfa', '/'], ['TÜYAP fuar çiçekçisi', TUYAP.page]],
    hero: {
      eyebrow: 'TÜYAP çiçekçi · Büyükçekmece',
      title: 'TÜYAP çiçekçi: standınıza <em>çiçek gönderin.</em>',
      lead: `Büyükçekmece’deki TÜYAP Fuar ve Kongre Merkezi’nde orkide, açılış çelengi ve saksı bitkisini salon ve stant numaranıza teslim ediyoruz. ${FAST_STAND_DELIVERY}`,
      catalogAnchor,
      whatsappText: 'Merhaba, TÜYAP’ta bir standa çiçek göndermek istiyorum. Fuar adı, salon ve stant bilgilerini paylaşacağım.',
      image: '/assets/hero/tuyap-saksi-resmi-logo',
      imageAlt: 'TÜYAP’ta bir fuar standının önünde firma adlı şeritli saksı bitkisi',
    },
    factsList: [
      ['Teslimat ücreti', 'Fiyata dahil'],
      ['Teslim noktası', 'Salon ve stant numaranız'],
      ['Fotoğraflı onay', 'WhatsApp üzerinden'],
      next?.page
        ? ['Sıradaki TÜYAP fuarı', `<a href="${esc(next.page)}">${esc(next.name)} · ${esc(trRange([next.start, next.end]))}</a>`]
        : ['Fatura', 'Kurumsal e-Fatura'],
    ],
    sections: [
      { title: 'TÜYAP’a çiçek nasıl gönderilir?', html: `
        <p>TÜYAP’ta aynı günlerde birden fazla fuar ve onlarca salon olabilir. Siparişin doğru standa, doğru saatte ulaşması için bize dört bilgi yeter:</p>
        <ol><li><strong>Fuar adı</strong> — takvimde veya davetiyenizde yazan etkinliğin adı.</li><li><strong>Salon ve stant numarası</strong> — davetiyede veya katılımcı bilgilerinde yazar.</li><li><strong>Teslim alacak firma ve telefon</strong> — stantta ürünü teslim alacak kişi.</li><li><strong>Şerit yazısı</strong> — firma adınız ve kısa bir mesaj.</li></ol>
        <p>Bu bilgileri sipariş çekmecesine yazdığınızda, özetiniz WhatsApp’a düzenli bir mesaj olarak düşer; stok, saat ve ödemeyi aynı yazışmada netleştiririz.</p>` },
      { title: 'TÜYAP Fuar ve Kongre Merkezi’nde standa teslim', html: `
        <p>${esc(TUYAP.name)}, Büyükçekmece’de Cumhuriyet Mahallesi, Eski Hadımköy Yolu Caddesi No:9/1 adresindedir. TÜYAP çiçekçisi olarak siparişinizi fuar kapısında bırakmıyoruz: ürünü yazdığınız salon ve stant numarasına getirip teslim alacak kişiye veriyor, standdaki fotoğrafını WhatsApp’tan gönderiyoruz.</p>
        <p>Esenyurt’tan çalıştığımız için TÜYAP’a yol süremiz yaklaşık 5 dakikadır. Aynı günlerde birden fazla fuar düzenlendiğinde siparişe fuar adını da yazın. Böylece salon ve stant numarasını doğru etkinlikle eşleştirebiliriz.</p>` },
      { title: 'Ne zaman teslim edelim?', html: `
        <p><strong>Kurulum günü:</strong> Fuar açılışından önceki gün; çelenk ve büyük aranjmanlar standa yerleşmiş olur.</p>
        <p><strong>Açılış sabahı:</strong> İlk ziyaretçiler gelmeden önce; şeritli orkideler için en uygun an.</p>
        <p><strong>Fuar sırasında:</strong> İş ortağınızın standına tebrik veya kendi standınıza ek ürün gönderebilirsiniz. ${FAST_STAND_DELIVERY}</p>
        <p>Kurulum ve açılış teslimatı için tercih ettiğiniz saat aralığını belirtin. Stok ve fuara giriş uygunluğunu WhatsApp’ta teyit edelim. <a href="/teslimat-sureci.html">Teslimat sürecini inceleyin</a>.</p>` },
      { title: 'TÜYAP standları için ne seçmeli?', html: `
        <p>Stant girişinde dikkat çekmek için <a href="/kategori/acilis-fuar-celengi.html">açılış ve fuar çelengi</a>, karşılama bankosu ve iş ortaklarına tebrik için <a href="/kategori/vip-orkide.html">VIP orkide</a>, toplantı masaları için <a href="/kategori/stant-aranjmani.html">stant aranjmanı</a>, boş köşeleri yeşillendirmek için <a href="/kategori/saksi-bitkisi.html">saksı bitkisi</a> öneriyoruz. Saksı bitkileri fuar süresince kiralanabilir.</p>
        <p>Şeride firma logonuzu bastırabilir, yazıyı Türkçe, İngilizce veya iki dilli hazırlatabilirsiniz. Örnekler için <a href="/blog/fuar-acilis-celengi-serit-yazisi-ornekleri.html">şerit yazısı rehberine</a>, ürünleri kullanım amacına göre karşılaştırmak için <a href="${FAIR_FLORIST_PATH}#cicek-secimi">fuar çiçeği seçim rehberine</a> bakın.</p>` },
      { title: 'Fiyat, ödeme ve fatura', html: `
        <p>TÜYAP’a standa teslimat fiyata dahildir. Ödemeyi havale/EFT, kredi kartı veya teslimatta nakit olarak yapabilirsiniz; yöntem WhatsApp’ta netleşir. Firma bilgilerinize kurumsal e-Fatura düzenleriz. Ayrıntılı liste: <a href="/blog/fuar-cicegi-fiyatlari-2026.html">fuar çiçeği fiyat rehberi</a>.</p>` },
    ],
    featured: catalogAnchor && productStrip(products, { id: catalogAnchor, title: 'TÜYAP standları için <em>çiçekler.</em>' }),
    fairs: fairList(venueFairs, fairData.venues, { title: 'TÜYAP’ta yaklaşan <em>fuarlar.</em>' }),
    faq,
    cta: 'TÜYAP’taki fuarınız için <em>çiçekleri biz halledelim.</em>',
  });
}

/* ---------------- İFM ---------------- */
export function ifm(catalog, fairData) {
  const faq = [
    ['İFM’ye çiçek teslimatı ne kadar sürer?', `${FAST_STAND_DELIVERY} Yoğun açılış günleri için bir gün önceden sipariş vermenizi öneririz.`],
    ['İFM’de teslimat için ne bilmem gerekiyor?', 'Fuar adı, salon ve stant kodunuz, teslim alacak firma ve telefon numarası yeterlidir.'],
    ['Yabancı katılımcılar için İngilizce şerit yazabilir misiniz?', 'Evet. Şerit yazısını Türkçe, İngilizce veya iki dilli hazırlıyoruz; firma logonuzu da şeride bastırabiliriz.'],
    ['İFM teslimatı ücretli mi?', `Hayır. İFM’ye standa teslimat ürün fiyatına dahildir; kurumsal e-Fatura düzenlenir.`],
    ['Misafirimizin oteline çiçek gönderebilir misiniz?', 'Evet. Fuar katılımcılarının konakladığı otellere karşılama çiçeği ve orkide gönderebiliyoruz.'],
    ['Birden fazla standa aynı gün gönderim yapabilir misiniz?', 'Evet. Bayi ve iş ortaklarınızın standlarına aynı gün birden fazla ürün gönderebilir, tümü için tek kurumsal e-Fatura alabilirsiniz.'],
  ];
  const venueFairs = fairData.fairs.filter((f) => f.venue === 'ifm' || f.venue === 'both');
  return landing({
    path: IFM.page,
    // "İFM Çiçekçi" Google Ads'te "ifm çiçekçi" aramasının birebir karşılığıdır (Kalite Puanı, 29 Kasım 2026).
    title: 'İFM Çiçekçi | İstanbul Fuar Merkezi’ne Çiçek Gönder – Fuar Çiçekçim',
    description: 'İFM çiçekçi: Yeşilköy’deki İstanbul Fuar Merkezi’nde standa orkide, çelenk ve aranjman teslimatı. İki dilli şerit, çoklu stant siparişi ve kurumsal e-Fatura.',
    service: { name: 'İstanbul Fuar Merkezi’nde standa çiçek teslimatı', venues: [IFM] },
    drawerDefaults: { venue: IFM.id },
    crumbs: [['Ana sayfa', '/'], ['İFM fuar çiçekçisi', IFM.page]],
    hero: {
      eyebrow: 'İFM çiçekçi · Yeşilköy',
      title: 'İFM çiçekçi: <em>İstanbul Fuar Merkezi’nde standa teslim.</em>',
      lead: `İFM çiçekçiniz olarak Yeşilköy’deki İstanbul Fuar Merkezi’nde şeritli orkide, açılış çelengi ve aranjmanı salon ve stant kodunuza teslim ediyoruz. ${FAST_STAND_DELIVERY} Uluslararası katılımcılar için İngilizce veya iki dilli şerit hazırlıyoruz.`,
      whatsappText: 'Merhaba, İstanbul Fuar Merkezi’nde (İFM) bir standa çiçek göndermek istiyorum. Fuar adı, salon ve stant kodunu paylaşacağım.',
      image: '/assets/hero/ifm-ferforje',
      imageAlt: 'İstanbul Fuar Merkezi’nde bir standın önünde beyaz çiçekli ayaklı ferforje aranjman',
    },
    factsList: [
      ['Teslimat', `Onaydan itibaren ${M} dk`],
      ['Şerit dili', 'Türkçe · İngilizce · iki dilli'],
      ['Teslim noktası', 'Salon ve stant kodunuz'],
      ['Fatura', 'Kurumsal e-Fatura'],
    ],
    sections: [
      { title: 'İFM’ye çiçek göndermenin kolay yolu', html: `
        <p>İstanbul Fuar Merkezi, Yeşilköy’de çok salonlu bir fuar alanıdır; aynı anda birden fazla uluslararası fuar düzenlenebilir. Siparişin doğru standa ulaşması için <strong>fuar adı, salon ve stant kodu</strong>, <strong>teslim alacak firma</strong> ve <strong>telefon</strong> bilgisini paylaşmanız yeterli.</p>
        <p>İFM çiçekçisi olarak siparişinizi fuar kapısında bırakmıyoruz: ürünü yazdığınız salon ve stant koduna getirip teslim alacak kişiye veriyoruz. Ürün standa yerleştirildiğinde fotoğrafını WhatsApp’tan gönderiyoruz; böylece teslimatı uzaktan da takip edebilirsiniz.</p>` },
      { title: 'Uluslararası fuarlar için şerit ve kart', html: `
        <p>Yurt dışından gelen iş ortaklarınız için şerit yazısını İngilizce (“Wishing you a successful fair”) veya iki dilli (“İyi fuarlar · Have a great fair”) hazırlayabilir, firma logonuzu şeride bastırabiliriz. <a href="/blog/fuar-acilis-celengi-serit-yazisi-ornekleri.html">Şerit yazısı örneklerini inceleyin</a>.</p>` },
      { title: 'Bayi ve iş ortağı tebrikleri', html: `
        <p>Birden fazla iş ortağınızın standına tebrik göndermek istiyorsanız ürünleri tek siparişte toplayın. Her teslimat noktası için bilgileri ayrı girin:</p>
        <ul>
          <li>Alıcı firma ve teslim alacak kişinin telefonu</li>
          <li>İstanbul Fuar Merkezi salonu ve stant kodu</li>
          <li>İstenen teslimat aralığı, şerit dili ve şerit mesajı</li>
        </ul>
        <p>Teslimatları tek kurumsal e-Faturada toplayabiliriz. Toplu siparişler için <a href="/teklif.html">kurumsal teklif formunu</a>, ürünü seçmek için <a href="${FAIR_FLORIST_PATH}#cicek-secimi">fuar çiçeği seçim rehberini</a> kullanabilirsiniz.</p>` },
      { title: 'Fiyat, ödeme ve fatura', html: `
        <p>İFM’ye standa teslimat fiyata dahildir. Ödeme havale/EFT, kredi kartı veya teslimatta nakit olarak yapılabilir. Güncel fiyatlar için <a href="/blog/fuar-cicegi-fiyatlari-2026.html">fiyat rehberine</a> bakın.</p>` },
    ],
    strip: productStrip(picks(catalog), { title: 'İFM standları için <em>öneriler.</em>' }),
    fairs: fairList(venueFairs, fairData.venues, { title: 'İFM’de yaklaşan <em>fuarlar.</em>' }),
    faq,
    cta: 'İFM’deki fuarınız için <em>çiçekleri biz halledelim.</em>',
  });
}

/* ---------------- Fuar çiçekçisi ---------------- */
export function fuarCicekcisi(catalog, fairData) {
  const faq = [
    ['Size en yakın fuar merkezi hangisi?', 'Esenyurt’tan çalışıyoruz; TÜYAP Fuar ve Kongre Merkezi’ne yol süremiz yaklaşık 5 dakikadır. İstanbul Fuar Merkezi’ne (İFM) de standa teslimat yapıyoruz.'],
    ['Hangi fuar merkezlerine çiçek gönderiyorsunuz?', `İstanbul’daki ${TUYAP.name} (${TUYAP.district}) ve ${IFM.name} (${IFM.district}) standlarına teslimat yapıyoruz. Her ikisinde de standa teslimat fiyata dahildir.`],
    ['Fuar standına hangi çiçeği göndermeliyim?', 'Açılış ve tebrik için şeritli çelenk veya ferforje, karşılama bankosu için VIP orkide, toplantı masası için masa üstü aranjmanı seçebilirsiniz.'],
    ['Salon veya stant numarasını bilmiyorsam ne yapmalıyım?', 'Fuarın davetiyesini, yerleşim planını veya katılımcı listesini kontrol edin. Bilgiye ulaşamazsanız fuar adını ve teslim alacak firmayı WhatsApp’tan bize yazın.'],
    ['Fuar çiçeğini ne zaman sipariş etmeliyim?', `Açılış çelengi ve büyük aranjmanlar için kurulum gününe veya açılış sabahına teslimatı önceden planlamanızı öneririz. ${FAST_STAND_DELIVERY}`],
    ['Birden fazla standa tek sipariş verebilir miyim?', 'Evet. Her teslimat için salon, stant, alıcı firma ve şerit mesajını ayrı yazabilirsiniz. Firma bilgilerinize kurumsal e-Fatura düzenliyoruz.'],
    ['Gece veya hafta sonu sipariş verebilir miyim?', 'Evet. Sipariş hattımız 7/24 açıktır; WhatsApp’tan veya sitedeki sipariş çekmecesinden her saatte yazabilirsiniz.'],
    ['Hangi ödeme yöntemlerini kabul ediyorsunuz?', 'Havale/EFT, kredi kartı ve teslimatta nakit. Sitede online ödeme alınmaz; ödeme WhatsApp’ta netleşir.'],
    ['Fuar dışında lansman veya etkinlik süslemesi yapıyor musunuz?', 'Evet. Fuar içi lansman, kokteyl ve sahne çiçeklendirmesi için WhatsApp’tan veya kurumsal teklif formundan bilgi isteyebilirsiniz.'],
  ];
  return landing({
    path: FAIR_FLORIST_PATH,
    // "Fuar Çiçekçi" ve "En Yakın Fuar Çiçekçisi" hedef aramalar olarak korunur; "İstanbul" 29 Kasım 2026'da
    // Google Ads "istanbul fuar çiçekçi" kelimesi için eklendi.
    title: 'Fuar Çiçekçi | İstanbul’da En Yakın Fuar Çiçekçisi – Fuar Çiçekçim',
    description: `İstanbul fuar çiçekçisi: TÜYAP ve İFM standlarına açılış çelengi, VIP orkide ve aranjman. ${DELIVERY.promise}, 7/24 WhatsApp.`,
    service: { name: 'TÜYAP ve İFM fuar standlarına çiçek teslimatı', venues: [TUYAP, IFM] },
    // "fuar çiçekçim yorumlar" aramasında bu sayfa da gösteriliyor (Search Console, Kasım 2026).
    reviews: 'fuar-cicekcisi',
    crumbs: [['Ana sayfa', '/'], ['Fuar çiçekçisi', FAIR_FLORIST_PATH]],
    hero: {
      eyebrow: 'Fuar çiçekçi · İstanbul',
      title: 'Fuar çiçekçi: standlara uzman, <em>size en yakın.</em>',
      lead: `İstanbul fuar çiçekçisi olarak açılış çelengi, VIP orkide ve stant aranjmanını TÜYAP veya İstanbul Fuar Merkezi’nde (İFM) belirttiğiniz salon ve standa getiriyoruz. Esenyurt’tan TÜYAP’a yol süremiz yaklaşık 5 dakikadır. ${FAST_STAND_DELIVERY}`,
      whatsappText: 'Merhaba, bir fuar standına çiçek göndermek istiyorum. Fuar merkezi, salon ve stant bilgilerini paylaşacağım.',
    },
    factsList: [
      ['Konum', `${esc(SITE.address.district)}, ${esc(SITE.address.city)}`],
      ['TÜYAP’a', 'Yaklaşık 5 dakika'],
      ['Teslimat vaadi', esc(DELIVERY.promise)],
      ['Teslimat ücreti', 'Fiyata dahil'],
    ],
    sections: [
      { title: '“En yakın fuar çiçekçisi” ararken neye bakmalı?', html: `
        <p>Fuar sabahı yetişmesi gereken bir çelenk ya da iş ortağınızın standına gidecek bir orkide için yakınlık tek başına yetmez. Asıl önemli olan üç şeydir: <strong>standa teslim</strong> (fuar kapısına değil, salon ve stant numarasına), <strong>teyitli süre</strong> ve <strong>teslimatın kanıtı</strong>.</p>
        <p>Biz siparişi WhatsApp’ta yazılı onaylıyor, ${M} dakikalık süreyi onaydan itibaren başlatıyor ve teslimattan sonra ürünün standdaki fotoğrafını gönderiyoruz.</p>` },
      { id: 'cicek-secimi', title: 'Fuar standına hangi çiçek gönderilir?', html: `
        <ul>
          <li><strong>Açılış ve tebrik için:</strong> Stant girişine firma şeritli <a href="/kategori/acilis-fuar-celengi.html">açılış çelengi</a> gönderin. Ayaklı bir tasarım için <a href="/kategori/ferforje-aranjman.html">ferforje aranjmanlara</a> bakın.</li>
          <li><strong>Karşılama bankosu veya iş ortağı hediyesi için:</strong> <a href="/kategori/vip-orkide.html">VIP orkide</a> seçin. Şeride firma adınızı ve tebrik mesajınızı yazdırabilirsiniz.</li>
          <li><strong>Toplantı masası için:</strong> Karşılıklı görüşü açık tutan alçak bir <a href="/kategori/stant-aranjmani.html">masa üstü aranjmanı</a> tercih edin.</li>
          <li><strong>Stant köşeleri için:</strong> Alanınıza uygun <a href="/kategori/saksi-bitkisi.html">saksı bitkilerini</a> seçin. Fuar süresince kiralama seçeneğini sorabilirsiniz.</li>
        </ul>
        <p><a href="#fuar-cicekleri">Bu sayfadaki ürünleri ve fiyatları</a> inceleyin. Birden fazla ürünü birlikte seçmek için <a href="/fuar-paketleri.html">fuar paketlerine</a>, toplu veya çoklu stant siparişleri için <a href="/teklif.html">kurumsal teklif formuna</a> bakın.</p>` },
      { id: 'siparis', title: 'Fuar çiçeği siparişi nasıl verilir?', html: `
        <ol>
          <li><strong>Çiçeği ve teslimat gününü seçin.</strong> Açılış için kurulum günü veya açılış sabahına plan yapabilirsiniz.</li>
          <li><strong>Fuar adı, salon ve stant numarasını paylaşın.</strong> Alıcı firma, teslim alacak kişinin telefonu ve varsa şerit mesajını ekleyin.</li>
          <li><strong>Siparişi WhatsApp’ta teyit edin.</strong> Stok, tercih ettiğiniz saat ve ödeme aynı yazışmada netleşir.</li>
          <li><strong>Teslimat fotoğrafınızı alın.</strong> Çiçeği belirttiğiniz standa teslim eder, fotoğrafını WhatsApp’tan paylaşırız.</li>
        </ol>
        <p>Stant kodunu bilmiyorsanız organizatörün katılımcı listesine veya sipariş ekranındaki salon ve stant yardımına bakabilirsiniz. <a href="/teslimat-sureci.html">Teslimat sürecini inceleyin</a>.</p>` },
      { title: 'Fuar merkezine göre teslimat bilgileri', html: `
        <ul>
          <li><a href="${TUYAP.page}">TÜYAP Fuar ve Kongre Merkezi’nde çiçek teslimatı</a> — Büyükçekmece. Kurulum günü, açılış sabahı ve fuar içi teslimat seçenekleri.</li>
          <li><a href="${IFM.page}">İstanbul Fuar Merkezi’nde (İFM) çiçek teslimatı</a> — Yeşilköy. Salon ve stant koduyla teslimat, iki dilli şerit ve çoklu stant siparişi.</li>
        </ul>
        <p>Her iki merkezde de standa teslimat fiyata dahildir. Etkinliğin tarihini <a href="/fuar-takvimi.html">fuar takviminden</a>, alıcı firmanın salon ve stant kodunu organizatörün katılımcı listesinden teyit edin.</p>` },
      { title: 'Fuar boyunca yanınızdayız', html: `
        <p>Firma logolu şeridi Türkçe, İngilizce veya iki dilli hazırlayabiliriz. Kurumsal siparişiniz için e-Fatura düzenleriz.</p>
        <p>Saksı bitkisi kiralama, fuar süresince solan çiçek değişimi ve katılımcı oteline karşılama çiçeği için WhatsApp’tan bize yazın.</p>` },
    ],
    strip: productStrip(picks(catalog), { id: 'fuar-cicekleri', title: 'Fuar standları için <em>çiçek seçenekleri.</em>' }),
    fairs: fairList(fairData.fairs, fairData.venues, { limit: 6 }),
    faq,
  });
}

/* ---------------- Avrasya 2026 (fuara özel) ---------------- */
export function avrasya(catalog, fairData) {
  const path = '/tuyap-avrasya-pencere-kapi-cam-2026.html';
  // Fuar bittiğinde yaklaşan listeden düşer; sayfa kendi tarihlerini tüm takvimden alır (FAIR_DAYS artık başka fuarı gösterebilir).
  const fair = fairData.allFairs.find((f) => f.page === path) || { name: 'Avrasya Pencere, Kapı ve Cam Fuarları', start: '2026-11-21', end: '2026-11-24' };
  const range = `${trRange([fair.start, fair.end])} 2026`;
  // Fuar bittiyse (derleme günü bitişten sonraysa) metin geçmiş zamana döner ve sıradaki TÜYAP fuarına yönlendirir.
  // Sayfa ve adresi korunur (SEO); fuar sürerken çıktı değişmez.
  const ended = Boolean(fairData.today) && fairData.today > fair.end;
  const next = ended ? fairData.fairs.find((f) => f.venue === TUYAP.id || f.venue === 'both') : null;
  const nextRange = next ? `${trRange([next.start, next.end])} ${next.start.slice(0, 4)}` : '';
  const nextLink = next ? (next.page ? `<a href="${esc(next.page)}">${esc(next.name)}</a>` : esc(next.name)) : '';
  const delivery = ['Teslimat ne kadar sürer?', `Sipariş onayından itibaren ${M} dakikada standa teslim ederiz. Süre onaydan başlar; ürünün stokta ve fuar girişinin uygun olması gerekir.`];
  const standNo = ['Stant numaramı nereden öğrenebilirim?', 'Salon ve stant numarası fuar davetiyesinde veya organizatörün katılımcı bilgilerinde yer alır. Emin değilseniz siparişten önce WhatsApp’tan yazın, birlikte netleştirelim.'];
  const faq = ended ? [
    [`${fair.name} sona erdi; başka bir TÜYAP fuarına çiçek gönderebilir miyim?`, `Evet. TÜYAP’taki fuarlarda dilediğiniz standa sipariş onayından itibaren ${M} dakikada teslim ediyoruz.${next ? ` Sıradaki TÜYAP fuarı ${next.name} (${nextRange}).` : ''} Diğer tarihler için fuar takvimine bakabilirsiniz.`],
    delivery,
    standNo,
  ] : [
    [`${fair.name} için hangi günlerde teslimat yapıyorsunuz?`, `Fuar günleri olan ${range} boyunca her gün teslimat yapıyoruz; fuar öncesi kurulum gününde de teslim edebiliriz.`],
    delivery,
    standNo,
  ];
  return page({
    path,
    title: `${fair.name} 2026 · TÜYAP Çiçek`,
    description: ended
      ? `${fair.name} ${range} tarihlerinde TÜYAP’ta yapıldı. Sonraki TÜYAP fuarlarına orkide ve çelenk: ${DELIVERY.promise}.`
      : `${range} ${fair.name} için TÜYAP’taki dilediğiniz standa orkide, çelenk ve aranjman. ${DELIVERY.promise}, fotoğraflı onay.`,
    jsonld: graph(
      businessNode(),
      { '@type': 'Event', name: fair.name, startDate: fair.start, endDate: fair.end, eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode', eventStatus: 'https://schema.org/EventScheduled', location: { '@type': 'Place', name: TUYAP.name, address: { '@type': 'PostalAddress', addressLocality: 'Büyükçekmece', addressRegion: 'İstanbul', addressCountry: 'TR' } } },
      breadcrumbNode([['Ana sayfa', '/'], ['TÜYAP fuar çiçekçisi', TUYAP.page], [fair.name, path]]),
      faqNode(faq),
    ),
    body: pageHero({
      crumbs: [['Ana sayfa', '/'], ['TÜYAP', TUYAP.page], [fair.name, path]],
      eyebrow: ended ? `${range} · TÜYAP İstanbul · Sona erdi` : `${range} · TÜYAP İstanbul`,
      title: ended ? `${esc(fair.name)} <em>sona erdi.</em>` : `${esc(fair.name)} için <em>standınız hazır olsun.</em>`,
      lead: ended
        ? `Fuar ${range} tarihlerinde TÜYAP’ta düzenlendi. Sıradaki TÜYAP fuarlarında da standınıza veya iş ortaklarınıza orkide, çelenk ve aranjman gönderebilirsiniz; siparişinizi salon ve stant numarasına göre ${M} dakikada teslim ediyoruz.${next ? ` Sıradaki TÜYAP fuarı: ${nextLink} (${nextRange}).` : ''}`
        : `Avrasya fuarlarında iş ortaklarınıza iyi fuarlar dileyin, kendi standınızı çiçeklerle karşılamaya hazırlayın. Siparişinizi salon ve stant numarasına göre ${M} dakikada teslim ediyoruz.`,
      image: '/assets/hero/tuyap-orkide',
      imageAlt: 'TÜYAP’ta stant bankosunda firma adlı şeritli beyaz orkide',
    })
      + facts([
        ['Fuar tarihi', ended ? `${range} · sona erdi` : range],
        next ? ['Sıradaki TÜYAP fuarı', `${nextLink} · ${nextRange}`] : ['Fuar merkezi', esc(TUYAP.name)],
        ['Teslimat', `Onaydan itibaren ${M} dk`],
        ['Esenyurt → TÜYAP', 'Yaklaşık 5 dakika'],
      ])
      + productStrip(avrasyaPicks(catalog), { title: ended ? 'TÜYAP standları için <em>seçimler.</em>' : 'Avrasya standları için <em>seçimler.</em>' })
      + faqBlock(faq)
      + ctaBand(ended ? 'Sıradaki fuarda <em>ilk izlenimi siz bırakın.</em>' : 'Avrasya fuarında <em>ilk izlenimi siz bırakın.</em>'),
  });
}

/* ---------------- Plast Eurasia ---------------- */
export function plastEurasia(catalog, fair, today) {
  const range = `${trRange([fair.start, fair.end])} ${fair.start.slice(0, 4)}`;
  const firstDay = today > fair.start ? today : fair.start;
  const active = firstDay <= fair.end;
  const dayMs = 24 * 60 * 60 * 1000;
  const days = active
    ? Array.from({ length: (Date.parse(fair.end) - Date.parse(firstDay)) / dayMs + 1 },
      (_, offset) => new Date(Date.parse(firstDay) + offset * dayMs).toISOString().slice(0, 10))
    : null;
  const products = tuyapProducts(catalog);
  const catalogAnchor = products.length ? TUYAP_CATALOG : undefined;
  const whatsappText = active
    ? `Merhaba, ${fair.name} için TÜYAP’taki bir standa çiçek göndermek istiyorum.`
    : 'Merhaba, TÜYAP’ta bir standa çiçek göndermek istiyorum.';
  const faq = [
    ['Standa çiçek göndermek için hangi bilgiler gerekir?', 'Fuar adı, salon ve stant numarası, teslim alacak firma ve varsa şerit yazısını siparişe ekleyin.'],
    ['Kurulum gününe teslimat planlayabilir miyim?', 'Evet. Tarih ve saat aralığını önceden paylaşın. Teslimat, fuara giriş izni ve ürün uygunluğu teyit edildikten sonra planlanır.'],
    ['TÜYAP standına teslimat fiyata dahil mi?', 'Evet. Ürün fiyatına TÜYAP standına teslimat dahildir.'],
  ];

  return landing({
    path: fair.page,
    title: 'Plast Eurasia 2026 Çiçek Siparişi | TÜYAP',
    description: `${range} Plast Eurasia İstanbul fuarında TÜYAP standına orkide, çelenk ve saksı bitkisi gönderin. Ürünleri ve fiyatları inceleyin.`,
    crumbs: [['Ana sayfa', '/'], ['TÜYAP fuar çiçekçisi', TUYAP.page], [fair.name, fair.page]],
    hero: {
      eyebrow: `${range} · TÜYAP İstanbul`,
      title: `${esc(fair.name)} <em>stant çiçekleri.</em>`,
      lead: active
        ? `Standınıza veya bir iş ortağınıza orkide, açılış çelengi ya da saksı bitkisi gönderin. Stok ve fuar girişi uygunsa sipariş onayından itibaren ${M} dakikada teslim ediyoruz.`
        : `${esc(fair.name)} ${range} tarihlerinde düzenlendi. Diğer TÜYAP fuarları için standa teslim çiçek seçeneklerini inceleyin.`,
      image: '/assets/hero/tuyap-orkide',
      imageAlt: 'Fuar standı bankosunda beyaz orkide ve pastel aranjman',
      catalogAnchor,
      whatsappText,
    },
    drawerDefaults: { venue: TUYAP.id, fairName: active ? fair.name : '', days, catalogAnchor },
    factsList: [
      ['Fuar tarihi', `<a href="${esc(fair.url)}">${esc(range)}</a>`],
      ['Fuar merkezi', esc(TUYAP.name)],
      ['Teslimat ücreti', 'Fiyata dahil'],
      ['Fotoğraflı onay', 'WhatsApp üzerinden'],
    ],
    featured: catalogAnchor && productStrip(products, { id: catalogAnchor, title: 'Standa gönderilebilecek <em>çiçekler.</em>' }),
    sections: [
      { title: 'Standa çiçek siparişi', html: `
        <p>Katalogdan bir ürün seçin. Sepette salon ve stant numarasını, teslim alacak firmayı ve şerit yazısını ekleyin. Firma logonuzu da şeride basabiliriz.</p>
        <p>Teslimat günü ve saatini seçin. Kurulum günü siparişleri veya birden fazla stant için <a href="/teklif.html">kurumsal teklif</a> formunu da kullanabilirsiniz.</p>` },
    ],
    faq,
    cta: 'TÜYAP’taki standınıza <em>çiçek gönderin.</em>',
  });
}

/* ---------------- Fuar takvimi ---------------- */
export function takvim(fairData) {
  const path = '/fuar-takvimi.html';
  const vName = (id) => (id === 'both' ? 'TÜYAP & İFM' : fairData.venues[id]?.short || id);
  const months = new Map();
  for (const f of fairData.fairs) {
    const key = new Intl.DateTimeFormat('tr-TR', { month: 'long', year: 'numeric', timeZone: 'Europe/Istanbul' }).format(new Date(`${f.start}T12:00:00+03:00`));
    if (!months.has(key)) months.set(key, []);
    months.get(key).push(f);
  }
  // Etkinlik şeması: yalnızca takvimdeki gerçek alanlar (ad, tarih, merkez, sektör). Organizatör ve bilet bilgisi bilinmediği için yazılmaz.
  const place = (id) => {
    const v = fairData.venues[id];
    return v && { '@type': 'Place', name: v.name, address: { '@type': 'PostalAddress', addressLocality: v.district, addressRegion: 'İstanbul', addressCountry: 'TR' } };
  };
  const eventNode = (f) => {
    const places = (f.venue === 'both' ? ['tuyap', 'ifm'] : [f.venue]).map(place).filter(Boolean);
    const where = places.map((p) => p.name).join(' ve ');
    return {
      '@type': 'Event',
      '@id': `${abs(path)}#${f.id}`,
      name: f.name,
      description: `${f.name}${f.sector ? ` (${f.sector})` : ''}, ${where} alanında ${trRange([f.start, f.end])} tarihleri arasında düzenlenir.`,
      startDate: f.start,
      endDate: f.end,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: places.length === 1 ? places[0] : places,
      url: f.page ? abs(f.page) : `${abs(path)}#${f.id}`,
      sameAs: f.url || undefined,
    };
  };
  const body = pageHero({
    crumbs: [['Ana sayfa', '/'], ['Fuar takvimi', path]],
    eyebrow: 'İstanbul fuar takvimi',
    title: 'TÜYAP ve İFM <em>fuar takvimi.</em>',
    lead: 'Çiçek göndereceğiniz fuarı bulun ve “Bu fuar için sipariş” deyin; fuar adı ve fuar merkezi sipariş çekmecesine otomatik gelir.',
  }) + `
<section class="section fairs">
  <div class="wrap">
    <p class="prose">Standınıza hangi çiçeği göndereceğinize karar vermek için <a href="${FAIR_FLORIST_PATH}#cicek-secimi">fuar çiçeği seçim rehberine</a> bakın.</p>
    ${[...months].map(([month, list]) => `
    <h2 class="fairs__month">${esc(month)}</h2>
    <ol class="fairs__list">
      ${list.map((f) => `
      <li class="fair" id="${esc(f.id)}">
        <p class="fair__date">${trRange([f.start, f.end])}</p>
        <div><h3 class="fair__name">${f.page ? `<a href="${f.page}">${esc(f.name)}</a>` : esc(f.name)}</h3><p class="fair__meta">${esc(vName(f.venue))} · ${esc(f.sector || '')}</p></div>
        <button class="fair__cta" type="button" data-drawer-open data-fair="${esc(f.name)}" data-venue="${esc(vName(f.venue))}" data-track-location="fair-calendar">Bu fuar için sipariş ${icon('arrow-up-right')}</button>
      </li>`).join('')}
    </ol>`).join('')}
    <p class="fairs__note">Son güncelleme: ${esc(fairData.updatedAt)}. Kaynak: TÜYAP ve İFM resmî fuar takvimleri. Tarihler organizatör tarafından değiştirilebilir; sipariş sırasında teyit ederiz.</p>
  </div>
</section>` + ctaBand('Fuarınızı buldunuz mu? <em>Çiçekleri de bulalım.</em>');
  return page({
    path,
    title: 'İstanbul Fuar Takvimi 2026–2027 | TÜYAP, İFM – Fuar Çiçekçim',
    description: 'TÜYAP ve İstanbul Fuar Merkezi (İFM) 2026–2027 fuar takvimi. Fuarınızı bulun, standınız için çiçek ve çelenk siparişini tek tıkla oluşturun.',
    jsonld: graph(businessNode(), breadcrumbNode([['Ana sayfa', '/'], ['Fuar takvimi', path]]), ...fairData.fairs.map(eventNode)),
    body,
  });
}

/* ---------------- Hizmetler ---------------- */
export function hizmetler(catalog) {
  const path = '/hizmetler.html';
  const services = [
    ['flower-2', 'Açılış ve fuar çelengi', 'Stant önünde ve açılışta en görünür tebrik. Tek ve çift katlı çelenkler, ferforje ayaklı aranjmanlar; firma adınız şeritte.', '/kategori/acilis-fuar-celengi.html'],
    ['sparkles', 'VIP orkide ve şeritli tebrik', 'Karşılama bankosu ve iş ortağı tebrikleri için çok dallı orkideler. Şeride firma logosu basılabilir.', '/kategori/vip-orkide.html'],
    ['flower', 'Stant aranjmanı', 'Toplantı masaları ve karşılama alanı için orkide, lilyum ve gül aranjmanları.', '/kategori/stant-aranjmani.html'],
    ['sprout', 'Stant yeşillendirme ve kiralama', 'Saksı bitkileriyle boş köşeler ve geçişler; fuar süresince kiralama seçeneğiyle.', '/kategori/saksi-bitkisi.html'],
    ['languages', 'Logolu ve çok dilli şerit', 'Şeritte firma logonuz; yazı Türkçe, İngilizce veya iki dilli.', '/blog/fuar-acilis-celengi-serit-yazisi-ornekleri.html'],
    ['party-popper', 'Lansman ve etkinlik çiçeklendirmesi', 'Fuar içi lansman, kokteyl, sahne ve masa çiçeklendirmesi; konseptinize göre.', '/teklif.html'],
    ['hotel', 'Otellere teslimat', 'Fuar katılımcılarının konakladığı otellere karşılama çiçeği ve orkide.', '/iletisim.html'],
    ['refresh-ccw', 'Fuar boyu bakım', 'Kurulum gününde teslimat ve fuar süresince solan çiçek değişimi.', '/teslimat-sureci.html'],
  ];
  const body = pageHero({
    crumbs: [['Ana sayfa', '/'], ['Hizmetler', path]],
    eyebrow: 'Hizmetlerimiz',
    title: 'Fuar standınız için <em>uçtan uca çiçek.</em>',
    lead: `Açılış çelenginden stant yeşillendirmeye, şeritli orkideden lansman çiçeklendirmesine. Tüm hizmetlerde fotoğraflı teslim onayı, kurumsal e-Fatura ve TÜYAP–İFM’de ${DELIVERY.promise} standarttır.`,
  }) + `
<section class="section services">
  <div class="wrap">
    <ol class="services__list">
      ${services.map(([ic, t, d, href], i) => `
      <li class="service" data-reveal>
        <span class="service__num">${String(i + 1).padStart(2, '0')}</span>
        ${icon(ic, 'icon service__icon')}
        <h2 class="service__title">${esc(t)}</h2>
        <p>${esc(d)}</p>
        <a class="service__link" href="${href}">Ayrıntılar ${icon('arrow-up-right')}</a>
      </li>`).join('')}
    </ol>
    <p class="section-head__lead">Çelenk, orkide veya stant aranjmanı seçmek için <a href="${FAIR_FLORIST_PATH}#cicek-secimi">fuar çiçeği seçim rehberine</a> bakın.</p>
  </div>
</section>` + productStrip(picks(catalog)) + ctaBand();
  return page({
    path,
    title: 'Fuar Çiçekçiliği Hizmetleri | Fuar Çiçekçim',
    description: 'TÜYAP ve İFM fuarları için açılış çelengi, logolu şeritli orkide, stant aranjmanı, bitki kiralama, lansman çiçeklendirmesi ve otellere teslimat.',
    jsonld: graph(businessNode(), breadcrumbNode([['Ana sayfa', '/'], ['Hizmetler', path]]),
      { '@type': 'ItemList', name: 'Fuar çiçekçiliği hizmetleri', itemListElement: services.map(([, t, d], i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'Service', name: t, description: d, provider: { '@id': `${SITE.url}/#isletme` }, areaServed: VENUES.map((v) => v.name) } })) }),
    body,
  });
}

/* ---------------- Hakkımızda ---------------- */
export function hakkimizda() {
  const path = '/hakkimizda.html';
  return page({
    path,
    title: 'Hakkımızda | Fuar Çiçekçim – TÜYAP ve İFM Fuar Çiçekçisi',
    description: 'Fuar Çiçekçim, TÜYAP ve İFM fuarlarına odaklanan kurumsal bir çiçekçidir. Esenyurt’tan 7/24 standa teslimat, logolu şerit, fotoğraflı onay ve e-Fatura.',
    jsonld: graph(businessNode(), { '@type': 'AboutPage', url: abs(path), name: 'Hakkımızda', about: { '@id': `${SITE.url}/#isletme` } }, breadcrumbNode([['Ana sayfa', '/'], ['Hakkımızda', path]])),
    body: pageHero({
      crumbs: [['Ana sayfa', '/'], ['Hakkımızda', path]],
      eyebrow: 'Hakkımızda',
      title: 'Yalnızca fuarlara odaklanan <em>bir çiçekçi.</em>',
      lead: 'Fuar Çiçekçim, İstanbul’un iki büyük fuar merkezi TÜYAP ve İFM’deki standlar için kurulmuş kurumsal bir çiçekçilik markasıdır. Esenyurt’tan çalışıyor, 7/24 sipariş alıyoruz.',
      ctas: false,
    }) + prose([
      { title: 'Fuar çiçekçiliği ayrı bir iştir', html: '<p>Fuar standı; klimalı salon havası, suni ışık ve birkaç günlük yoğun ziyaretçi trafiğiyle bir ofisten çok farklıdır. Ürünlerimizi bu koşullara göre seçiyor, teslimatı fuarın ritmine göre planlıyoruz: kurulum günü, açılış sabahı ya da fuar sırasında.</p>' },
      { title: 'Satın alma ekiplerinin sevdiği düzen', html: `<p>Siparişler WhatsApp’ta yazılı olarak teyit edilir. Ürün standa yerleştirildiğinde fotoğrafını gönderir, firmanıza kurumsal e-Fatura düzenleriz. Ödeme havale/EFT, kredi kartı veya teslimatta nakit yapılabilir.</p>` },
      { title: 'Şeritte markanız', html: '<p>Şeride firma logonuzu basabilir, mesajınızı Türkçe, İngilizce veya iki dilli yazdırabilirsiniz. Sipariş sırasında şerit yazısını canlı önizlemede görürsünüz.</p>' },
    ]) + ctaBand(),
  });
}

/* ---------------- İletişim ---------------- */
export function iletisim() {
  const path = '/iletisim.html';
  const hasStreetAddress = Boolean(SITE.address.street);
  const directionsParams = new URLSearchParams({
    api: '1',
    destination: `${SITE.name}, ${SITE.addressLine}`,
    destination_place_id: CONTACT.mapsPlaceId,
  });
  const mapUrl = hasStreetAddress ? `https://www.google.com/maps/dir/?${directionsParams}` : CONTACT.maps;
  const mapLabel = hasStreetAddress ? 'Google Haritalar’da yol tarifi al' : 'Haritalar’da aç';
  const mapLink = CONTACT.maps ? `<a class="facts__link" href="${esc(mapUrl)}" target="_blank" rel="noopener" data-track="maps_click" data-track-location="contact">${icon('map-pin')}${mapLabel}</a>` : '';
  return page({
    path,
    title: 'İletişim ve Adres | Fuar Çiçekçim – 7/24 Sipariş, Esenyurt',
    description: `İletişim: ${CONTACT.phoneDisplay}, WhatsApp. Adres: ${SITE.addressLine}. TÜYAP ve İFM’ye 7/24 teslimat.`,
    jsonld: graph(businessNode(), { '@type': 'ContactPage', url: abs(path), name: 'İletişim', about: { '@id': `${SITE.url}/#isletme` } }, breadcrumbNode([['Ana sayfa', '/'], ['İletişim', path]])),
    body: pageHero({
      crumbs: [['Ana sayfa', '/'], ['İletişim', path]],
      eyebrow: 'İletişim',
      title: 'Bize her saatte <em>ulaşabilirsiniz.</em>',
      lead: 'Telefon, WhatsApp ya da sipariş çekmecesi — size hangisi kolaysa. Sipariş hattımız 7/24 açıktır.',
    }) + facts([
      ['Telefon / WhatsApp', `<a href="tel:${CONTACT.phoneE164}" data-track="phone_click" data-track-location="contact">${esc(CONTACT.phoneDisplay)}</a>`, 'wide'],
      ['E-posta', `<a href="mailto:${CONTACT.email}">${esc(CONTACT.email)}</a>`, 'wide'],
      [hasStreetAddress ? 'Adres' : 'Konum', `<address>${esc(SITE.addressLine)}</address>${mapLink}`, 'wide'],
      ['Çalışma saatleri', '7/24 sipariş ve teslimat', 'wide'],
    ]) + prose([
      { title: 'Hizmet bölgemiz', html: `<p>Standa teslimat yaptığımız fuar merkezleri: <a href="${TUYAP.page}">${esc(TUYAP.name)}</a> (Büyükçekmece) ve <a href="${IFM.page}">${esc(IFM.name)}</a> (Yeşilköy). Esenyurt’tan TÜYAP’a yol süremiz yaklaşık 5 dakikadır. Fuar katılımcılarının konakladığı otellere de karşılama çiçeği gönderiyoruz.</p>` },
      { title: 'Sosyal medya', html: `<p>Instagram: <a href="${CONTACT.instagram}" target="_blank" rel="noopener">@fuarcicekcim</a></p>` },
    ]) + ctaBand(),
  });
}

/* ---------------- SSS ---------------- */
export const SSS = [
  ['Teslimat ne kadar sürer?', `TÜYAP ve İFM’ye sipariş onayından itibaren ${M} dakikada standa teslim ederiz. Süre onaydan başlar; ürünün stokta ve fuar girişinin uygun olması gerekir.`],
  ['Hangi fuar merkezlerine teslimat yapıyorsunuz?', `${TUYAP.name} (Büyükçekmece) ve ${IFM.name} (Yeşilköy). Ayrıca fuar katılımcılarının konakladığı otellere teslimat yapıyoruz.`],
  ['Fiyatlara teslimat dahil mi?', 'TÜYAP ve İFM’ye standa teslimat fiyata dahildir.'],
  ['Ödemeyi nasıl yapıyorum?', 'Havale/EFT, kredi kartı veya teslimatta nakit. Sitede online ödeme alınmaz; sipariş özetiniz WhatsApp’a iletilir ve ödeme aynı yazışmada netleşir.'],
  ['Kurumsal fatura kesiyor musunuz?', 'Evet. Firma ünvanı, vergi dairesi ve vergi numaranızı paylaştığınızda kurumsal e-Fatura düzenleriz.'],
  ['Şeride logo basılabiliyor mu?', 'Evet. Logonuzu WhatsApp’tan gönderin; şeride firma logonuz ve mesajınız basılır. Yazı Türkçe, İngilizce veya iki dilli olabilir.'],
  ['Kurulum gününde teslim ediyor musunuz?', 'Evet. Fuar açılışından önceki kurulum gününde veya açılış sabahı teslim edebiliriz.'],
  ['Fuar boyunca çiçekler solarsa?', 'Fuar süresince solan çiçekleri değiştiriyoruz; WhatsApp’tan yazmanız yeterli.'],
  ['Bitki kiralama var mı?', 'Evet. Saksı bitkilerini fuar süresince kiralayabilirsiniz; fiyat için WhatsApp’tan veya kurumsal teklif formundan yazın.'],
  ['Teslim edildiğini nasıl bileceğim?', 'Teslimattan sonra ürünün standdaki fotoğrafını WhatsApp’tan gönderiyoruz.'],
  ['Birden fazla standa sipariş verebilir miyim?', 'Evet. Ürünleri tek siparişte toplayın; sepette her ürünün altına ayrı salon, stant, teslim alacak firma ve şerit yazısı girebilirsiniz. Aynı üründen birden fazla adet farklı standlara da gönderilebilir. Tümü için tek fatura düzenlenir.'],
  ['Gece veya hafta sonu sipariş verebilir miyim?', 'Evet. Sipariş hattımız 7/24 açıktır.'],
];

export function sss() {
  const path = '/sss.html';
  return page({
    path,
    title: 'Sık Sorulan Sorular | Fuar Çiçeği Siparişi – Fuar Çiçekçim',
    description: `Fuar çiçeği siparişi hakkında merak edilenler: ${DELIVERY.promise}, teslimat, ödeme yöntemleri, kurumsal fatura, logolu şerit, bitki kiralama.`,
    jsonld: graph(businessNode(), breadcrumbNode([['Ana sayfa', '/'], ['Sık sorulan sorular', path]]), faqNode(SSS)),
    body: pageHero({ crumbs: [['Ana sayfa', '/'], ['SSS', path]], eyebrow: 'Sık sorulan sorular', title: 'Sipariş vermeden önce <em>bilmeniz gerekenler.</em>', ctas: false }) + faqBlock(SSS, 'Tüm <em>sorular.</em>') + ctaBand(),
  });
}

/* ---------------- Teslimat süreci ---------------- */
export function teslimat() {
  const path = '/teslimat-sureci.html';
  const steps = [
    ['Siparişi oluşturun', 'Ürünleri sepete ekleyin; fuar merkezi, salon ve stant numarası, teslim günü ve saat aralığını seçin. Şerit yazısını canlı önizlemede görün.'],
    ['WhatsApp’ta onaylayın', 'Sipariş özetiniz numarasıyla birlikte WhatsApp’a düşer. Stok, teslim saati ve ödeme yöntemini (havale/EFT, kredi kartı veya teslimatta nakit) yazılı olarak netleştiririz.'],
    ['Hazırlık ve şerit', 'Ürün hazırlanır, şeride firma adınız veya logonuz basılır. Yazı Türkçe, İngilizce veya iki dilli olabilir.'],
    [`${M} dakikada standa teslim`, `Onaydan itibaren ${M} dakika içinde salon ve stant numarasına teslim ederiz. Kurulum günü veya açılış sabahı için önceden planlama da yapılabilir.`],
    ['Fotoğraflı onay ve fatura', 'Teslimattan sonra standdaki fotoğrafı WhatsApp’tan gönderir, kurumsal e-Faturanızı düzenleriz.'],
    ['Fuar boyunca destek', 'Fuar süresince solan çiçekleri değiştirir, ek siparişleri aynı hattan alırız.'],
  ];
  return page({
    path,
    title: `Teslimat Süreci | ${DELIVERY.promise.charAt(0).toUpperCase() + DELIVERY.promise.slice(1)} – Fuar Çiçekçim`,
    description: `Fuar çiçeği teslimat süreci adım adım: sipariş, WhatsApp onayı, şerit hazırlığı, ${DELIVERY.promise}, fotoğraflı onay ve kurumsal e-Fatura.`,
    jsonld: graph(businessNode(), breadcrumbNode([['Ana sayfa', '/'], ['Teslimat süreci', path]])),
    body: pageHero({
      crumbs: [['Ana sayfa', '/'], ['Teslimat süreci', path]],
      eyebrow: 'Teslimat süreci',
      title: 'Siparişten standa, <em>adım adım.</em>',
      lead: `${DELIVERY.condition} TÜYAP ve İFM’ye standa teslimat fiyata dahildir.`,
    }) + `
<section class="section">
  <div class="wrap">
    <ol class="timeline">
      ${steps.map(([t, d], i) => `<li class="timeline__item" data-reveal><span class="steps__num">${String(i + 1).padStart(2, '0')}</span><div><h2 class="timeline__title">${esc(t)}</h2><p>${esc(d)}</p></div></li>`).join('')}
    </ol>
  </div>
</section>` + ctaBand(),
  });
}

/* ---------------- 404 ---------------- */
export function notFound() {
  return page({
    path: '/404.html',
    title: `Sayfa bulunamadı | ${SITE.name}`,
    description: 'Aradığınız sayfa taşınmış ya da kaldırılmış olabilir.',
    robots: 'noindex, follow',
    body: pageHero({
      eyebrow: '404',
      title: 'Bu sayfa <em>solmuş.</em>',
      lead: 'Aradığınız sayfa taşınmış olabilir. Koleksiyona göz atın ya da siparişinizi doğrudan oluşturun.',
    }) + ctaBand(),
  });
}
