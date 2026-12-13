// Ana sayfa ürün araması: metin eşleştirme ve sıralama (arayüz bağlantısı catalog.js'te).
// Türkçe harfler ve büyük/küçük harf yok sayılır: "sef", "ŞEF" ve "şef" aynı şekilde "Şeflera"yı bulur; "yucca" ve "iki govde" da çalışır.
// Yazılan her sözcük ürün adında veya kategori adında geçmelidir (hepsi birden). Tek harf aramayı başlatmaz.

export const MIN_QUERY = 2;

export const fold = (value) => String(value ?? '')
  .toLocaleLowerCase('tr')
  .normalize('NFD')
  .replace(/\p{M}+/gu, '')
  .replace(/ı/g, 'i')
  .replace(/\s+/g, ' ')
  .trim();

export function compileQuery(raw) {
  const text = fold(raw);
  return { text, tokens: text.split(' ').filter(Boolean), active: text.length >= MIN_QUERY };
}

// Kart başına bir kez hazırlanan, harfleri sadeleştirilmiş arama metni: `name` yalnız ad, `all` ad + kategori.
export const searchEntry = (name, category = '') => ({ name: fold(name), all: fold(`${name} ${category}`) });

export const matches = (entry, query) => !!entry && query.tokens.every((token) => entry.all.includes(token));

// İlgiye göre sıra: adı yazılanla başlayanlar, sonra adında yazılanla başlayan sözcük olanlar, sonra diğerleri.
// Aynı puandakiler mevcut sırasını (stoktakiler, en çok satanlar, fiyat) korur.
export function rankByQuery(cards, index, query) {
  const score = (card) => {
    const entry = index.get(card);
    if (!entry) return 3;
    if (entry.name.startsWith(query.text)) return 0;
    return entry.name.split(' ').some((word) => word.startsWith(query.tokens[0])) ? 1 : 2;
  };
  return cards.map((card, i) => [card, score(card), i]).sort((a, b) => a[1] - b[1] || a[2] - b[2]).map(([card]) => card);
}
