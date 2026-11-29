// Ürüne özgü tanıtım metinleri (ürün sayfasındaki "Bu ürün hakkında" bölümü ve Product JSON-LD açıklaması).
// Fiyat, stok ve ürün listesi burada değil, `products-data.js` içindedir; bu dosya yalnız metin taşır.
// Kural: yalnız bitkinin/çiçeğin genel bilinen özellikleri ve ürün adında/fotoğrafında görünen içerik yazılır.
// Boy, adet, dayanma süresi gibi doğrulanmamış ölçüler yazılmaz (boy, kap ve içerik siparişte teyit edilir).
// Kaydı olmayan ürün sayfası eskisi gibi kategori metniyle çıkar; derleme hata vermez.

export const PRODUCT_COPY = {
  // ── Saksı bitkileri ──────────────────────────────────────────────
  'benjamin':
    'Benjamin (Ficus benjamina), küçük ve parlak yaprakları, sık dallarıyla klasik bir iç mekân ağacıdır. Yer değiştirmeye duyarlı olduğu için standda aydınlık ve sabit bir köşeye yerleştirilmesini öneririz; fuar sonrasında ofiste de kullanılabilir.',
  'seflera':
    'Şeflera, şemsiye gibi açılan parmak biçimli yapraklarıyla tanınır; yeşil-sarı alacalı yaprakları standa canlı bir renk katar. Orta ışığa uyum sağlayan, bakımı kolay bir bitki olduğu için hem stant dekorunda hem iş ortağına tebrik olarak sık tercih edilir.',
  'yucca-iki-govde':
    'Yucca, kalın gövdelerinin tepesinde açılan sert, kılıç biçimli yaprak demetleriyle tanınan, az su isteyen dayanıklı bir bitkidir. İki gövdeli formu tek gövdeli yuccaya göre daha dolgun görünür; stant köşesine dik ve düzenli bir yeşil vurgu ekler.',
  'yucca-uc-govde':
    'Üç gövdeli yuccada yaprak demetleri farklı yüksekliklerde açılır; bu katmanlı görünüm geniş stantlarda ve köşe boşluklarında hacim yaratır. Kuru salon havasına ve klimalı ortama iyi dayanır, az su ister.',
  'massengena-iki-govde':
    'Massengena (Dracaena fragrans), geniş ve kavisli yapraklarının ortasındaki açık sarı şeritle tanınır; halk arasında mısır bitkisi olarak da bilinir. Düşük ve orta ışığa uyum sağlar; iki gövdeli formu görüşme alanlarının yanına dolgun bir yeşillik getirir.',
  'massengena-uc-govde':
    'Üç gövdeli Massengena, farklı boylardaki gövdelerin üzerinde açılan sarı şeritli yaprak demetleriyle katmanlı bir görünüm sunar. Fuar salonunun yapay ışığına uyum sağlayan bu Dracaena türü, büyük stantlarda boşluk dolduran güçlü bir yeşil vurgudur.',
  'marginata-iki-govde':
    'Dracaena marginata, ince gövdeleri ve kenarları kırmızımsı, ince uzun yapraklarıyla sade ve modern bir görünüm verir. Az su ister ve klimalı ortamlara iyi uyum sağlar; iki gövdeli formu dar köşelere bile rahatça yerleşir.',
  'marginata-uc-govde':
    'Üç gövdeli Marginata\'da ince gövdeler farklı yüksekliklerde yapraklanır; ortaya çıkan hafif ve havadar siluet minimal stant tasarımlarıyla iyi uyum sağlar. Bakımı kolaydır ve kuru salon havasına dayanıklıdır.',
  'marginata-tricolor':
    'Marginata Tricolor, yeşil, krem ve pembe-kırmızı çizgili ince yapraklarıyla Dracaena ailesinin en renkli türlerinden biridir. Uzaktan bakıldığında sıcak bir ton bıraktığı için nötr renkli stantlara canlılık katar.',
  'kaucuk':
    'Kauçuk (Ficus elastica), büyük, parlak ve koyu yeşil deri dokulu yapraklarıyla güçlü ve şık bir görünüm verir. Bakımı kolaydır; karşılama bankosunun yanında veya görüşme masasının arkasında sade bir yeşil arka plan oluşturur.',
  'kaucuk-ikili':
    'İkili kauçukta aynı saksıda iki gövde yükselir; büyük, parlak koyu yeşil yapraklar daha geniş ve dolgun bir taç oluşturur. Kurumsal stantlarda ciddi ve düzenli bir görünüm isteyenler için uygundur.',
  'spatifilyum':
    'Spatifilyum, koyu yeşil yaprakları arasında yükselen beyaz, yelken biçimli çiçekleriyle tanınır. Düşük ışığa dayanıklı olduğu için iç mekânda en sık tercih edilen çiçekli bitkilerdendir; beyaz çiçekleri her stant rengine uyum sağlar.',
  'spatifilyum-buyuk':
    'Büyük boy spatifilyum, daha gür yaprak kütlesi ve çok sayıda beyaz yelken çiçeğiyle tek başına dikkat çeker. Yarı gölgeye uyum sağlayan bu bitki, karşılama alanında veya stant girişinde zarif bir çiçekli vurgu oluşturur.',
  'areka':
    'Areka palmiyesi (Dypsis lutescens), ince gövdelerinden kemer gibi açılan tüy biçimli yapraklarıyla standa tropik ve ferah bir hava katar. Geniş tacı sayesinde ada standlarda köşe ve bölme olarak da kullanılır.',
  'difenbahya':
    'Difenbahya, geniş, krem ve yeşil alacalı yapraklarıyla dolgun bir görünüm verir. Orta ışığa uyum sağlar ve bakımı kolaydır; görüşme alanlarının yanında yumuşak bir yeşil doku oluşturur. Özsuyu tahriş edici olduğu için yapraklarının ağza alınmaması gerekir.',
  'kroton':
    'Kroton, sarı, turuncu, kırmızı ve yeşil damarlı kalın yapraklarıyla en renkli yapraklı bitkilerden biridir. Rengini koruması için aydınlık bir noktada durmalıdır; sıcak tonları sonbahar fuarlarında ve kırmızı-turuncu kurumsal renklerde özellikle iyi durur.',
  'antoryum':
    'Kırmızı antoryum, parlak ve kalp biçimli kırmızı çiçek yapraklarıyla (brakteler) uzun süre renkli kalan bir saksı bitkisidir. Kırmızı tonu karşılama bankosunda hemen fark edilir; kesme çiçeğe göre daha kalıcı bir tebrik isteyenler için uygundur.',
  'guzmania':
    'Guzmania, bromelya ailesinden bir bitkidir: rozet biçimli yeşil yapraklarının ortasından kırmızı bir çiçek başlığı yükselir ve rengini uzun süre korur. Kompakt yapısı sayesinde masa üstüne ve karşılama bankosuna rahatça yerleşir.',
  'guzmania-uclu':
    'Üçlü Guzmania\'da aynı kapta üç bitki bir arada sunulur; kırmızı ve turuncu tonlu çiçek başlıkları tek bir guzmaniaya göre çok daha dolgun ve renkli bir görünüm verir. Rengini uzun süre koruyan bu bromelya türü, standa sıcak bir renk vurgusu ekler.',
  'ficus-bonsai':
    'Ficus bonsai, kalın ve kıvrımlı kökleri, kompakt yaprak tacıyla minyatür bir ağaç görünümündedir. Masa üstünde ve karşılama bankosunda dikkat çeken, bakımı görece kolay bir bonsai türüdür; iş ortağına özenli bir tebrik olarak da tercih edilir.',
  'pachira':
    'Pachira, birbirine örülmüş gövdesi ve el biçimli parlak yapraklarıyla tanınır; halk arasında "para ağacı" olarak bilinir. Bu yüzden yeni iş, açılış ve fuar tebriklerinde bereket dileği taşıyan bir hediye olarak sık seçilir.',
  'potos-sarmasik':
    'Potos (Epipremnum), kalp biçimli yeşil-sarı alacalı yapraklarıyla yosun sırık üzerinde dikey büyüyen bir sarmaşıktır. Bakımı en kolay bitkilerdendir ve düşük ışıkta da yaşar; dikey formu dar stant köşelerinde yer kaplamadan yeşillik sağlar.',
  'sansevieria':
    'Sansevieria (paşa kılıcı), dik, sert ve kenarları sarı çizgili kılıç biçimli yapraklarıyla tanınır. Az su ve düşük ışıkla yetinen, bakımı en kolay bitkilerden biridir; sade formu modern stantlara iyi uyum sağlar.',
  'ficus-lyrata':
    'Ficus lyrata (keman yapraklı incir), büyük, belirgin damarlı ve keman biçimli yapraklarıyla dekoratif bir iç mekân ağacıdır. Işığı sever; standın aydınlık bir köşesinde tek başına güçlü bir tasarım öğesi olur.',
  'calathea':
    'Calathea, çizgili ve desenli geniş yapraklarıyla dikkat çeker; yapraklarını akşamları yukarı kaldırdığı için halk arasında dua çiçeği olarak da anılır. Doğrudan güneş istemez, yarı gölgeyi sever; desenli yaprakları sade stantlara doku katar.',
  'aechmea':
    'Aechmea, gümüşi bantlı yaprak rozetinin ortasında açan pembe çiçek başlığıyla bromelya ailesinin en gösterişli türlerindendir. Çiçek başlığı uzun süre rengini korur; pembe tonu yumuşak renkli stantlara ve tebriklere uyum sağlar.',
  'benjamin-orgulu':
    'Örgülü Benjamin\'de gövdeler birbirine örülerek yükselir ve üstte top biçimli, sık bir yaprak tacı oluşur. Heykelsi formu sayesinde ada standlarda, VIP alanlarda ve büyük karşılama alanlarında tek başına bir tasarım öğesi olarak kullanılır.',
  'benjamin-starlight':
    'Benjamin Starlight, krem-beyaz kenarlı alacalı küçük yapraklarıyla klasik benjaminden daha açık ve parlak bir görünüm verir. Aydınlık bir köşede ışıltılı durur; açık renkli stant tasarımlarıyla iyi uyum sağlar.',
  'seflera-buyuk':
    'Büyük boy şeflera, gür ve dolgun yaprak tacıyla stant köşelerinde ve bölme arkalarında hacim yaratan, bakımı kolay bir bitkidir. Parmak biçimli yaprakları orta ışığa uyum sağlar; geniş stantlarda tek başına yeşil bir odak noktası olur.',
  'yucca-buyuk':
    'Büyük boy yucca, kalın gövdesi ve tepede açılan kılıç biçimli yaprak demetleriyle stant girişinde uzaktan görülen dik bir yeşil vurgu oluşturur. Az su ister ve kuru salon havasına dayanıklıdır.',

  // ── Orkideler ────────────────────────────────────────────────────
  'iki-dalli-beyaz-orkide':
    'İki dallı beyaz orkide (Phalaenopsis), iki çiçek dalı boyunca dizilen beyaz kelebek orkidelerden oluşur. Sade beyaz renk her kurumsal kimliğe uyduğu için fuar tebriklerinin en klasik seçimidir; şeritte firma adınız ve logonuz yer alır.',
  'iki-dalli-lila-orkide':
    'İki dallı lila orkide, Phalaenopsis\'in mor-lila tonlarında açan çiçekleriyle beyaz orkideye göre daha renkli bir tebrik sunar. Mor, pembe ve lila tonlu kurumsal kimliklere ve yumuşak renkli stantlara iyi uyum sağlar.',
  'dort-dalli-beyaz-orkide':
    'Dört dallı beyaz orkide, geniş bir kapta dört çiçek dalını bir araya getirir; böylece karşılama bankosunda iki dallı orkideye göre çok daha dolgun ve görünür bir tebrik olur. Yönetici tebrikleri ve önemli iş ortakları için tercih edilir.',
  'dort-dalli-lila-orkide':
    'Dört dallı lila orkide, dört Phalaenopsis dalını lila-mor tonlarda bir araya getirir. Renkli ve dolgun görünümü sayesinde kalabalık fuar koridorlarında bile dikkat çeker; mor tonlu kurumsal kimliklerde özellikle yakışır.',
  'alti-dalli-beyaz-orkide':
    'Altı dallı beyaz orkide, geniş kapta altı çiçek dalıyla yönetim düzeyindeki tebriklerde ve ada standlarda tercih edilen gösterişli bir seçimdir. Beyaz çiçeklerin yoğunluğu, karşılama alanında uzaktan fark edilen zarif bir kütle oluşturur.',
  'sekiz-dalli-beyaz-orkide':
    'Sekiz dallı beyaz orkide, seramik kapta sekiz Phalaenopsis dalını bir araya getiren en gösterişli orkide tebrikimizdir. Açılış günü, yönetim kurulu tebrikleri ve VIP alanlar için hazırlanır.',
  'beyaz-dendrobium':
    'Beyaz Dendrobium, dik kamış gövdeler boyunca dizilen çok sayıda küçük beyaz çiçekle klasik kelebek orkideden (Phalaenopsis) daha ince ve dikey bir siluet sunar. Dar karşılama bankolarında ve masa köşelerinde zarif bir alternatiftir.',
  'mavi-orkide-renklendirilmis':
    'Mavi orkidenin rengi doğal değildir: beyaz Phalaenopsis orkide özel bir yöntemle mavi renklendirilir. Lacivert ve mavi tonlu kurumsal kimlikler için dikkat çekici bir seçimdir; bitki sonraki çiçeklenmelerinde beyaz açar.',

  // ── Aranjmanlar ──────────────────────────────────────────────────
  'orkide-pembe-lilyum-beyaz-gul':
    'Beyaz orkide dallarının altında pembe lilyumlar ve beyaz güller bir araya gelir; yeşilliklerle tamamlanan aranjman yumuşak ve zarif bir renk dengesi sunar. Lilyumların kokusu belirgin olduğu için açık stant alanında ve karşılama bankosunda en iyi sonucu verir.',
  'beyaz-orkide-bahce-aranjmani':
    'Beyaz orkide, beyaz lilyum, gerbera ve güllerden oluşan bu aranjman tamamen beyaz-yeşil tonlardadır. Tek renkli sade görünümü her stant rengine ve kurumsal kimliğe uyar; ciddi ve şık bir tebrik isteyenler için uygundur.',
  'mor-orkide-lilyum-kirmizi-gul':
    'Mor orkide dalları, beyaz lilyumlar, kırmızı güller ve yeşil krizantemler bu aranjmanda canlı bir renk kontrastı oluşturur. Mor ve kırmızı tonlar kalabalık fuar salonunda uzaktan fark edilir; açılış günü tebrikleri için güçlü bir seçimdir.',
  'kutuda-beyaz-orkide-iki-renk-gul':
    'Kutuda sunulan bu aranjmanda beyaz orkide dallarının altında kırmızı ve beyaz güller sık bir gül yatağı oluşturur. Kutu formu toplantı masalarına ve karşılama bankosuna düzenli biçimde yerleşir; prestijli iş ortağı tebrikleri için hazırlanır.',
  'pembe-lilyum-aranjmani':
    'Pembe lilyumlar ve yeşilliklerden oluşan bu aranjman, iri çiçekleri ve canlı pembe tonuyla stant içinde hemen fark edilir. Lilyumların kokusu belirgindir; kapalı küçük toplantı odası yerine açık stant alanında kullanılmasını öneririz.',
  'kirmizi-gul-beyaz-gerbera':
    'Hasır sepette kırmızı güller, beyaz gerberalar ve küçük beyaz çiçeklerden oluşan bir masa aranjmanıdır. Kompakt boyutu sayesinde toplantı masalarına ve birden fazla standa toplu gönderimlere uygundur.',
  'beyaz-gerberali-bitki-aranjmani':
    'Uzun ince yapraklı yeşil bir bitkinin çevresine beyaz gerberalar yerleştirilerek hazırlanan bu aranjman, saksı bitkisinin kalıcılığını kesme çiçeğin canlılığıyla birleştirir. Kırmızı ambalajı karşılama alanında sıcak bir renk vurgusu yapar.',
  'beyaz-orkide-pembe-gul-beyaz-lilyum':
    'Beyaz silindir kapta iki dallı beyaz orkide, pembe güller ve beyaz lilyumlar bir arada sunulur. Beyaz ve pembe tonlar yumuşak ve zarif bir görünüm verir; karşılama bankosu ve iş ortağı tebrikleri için dengeli bir seçimdir.',
  'beyaz-orkide-lilyum-pembe-ortanca':
    'Ürün fotoğrafı bir fuar standında çekilmiştir. Aranjmanda beyaz orkide, beyaz lilyum, pembe ortanca, pembe güller ve antoryum bir arada kullanılır. Bol hacimli görünümü stant girişinde ve karşılama bankosunda güçlü bir tebrik etkisi yaratır.',

  // ── Çelenk ve ayaklı aranjmanlar ─────────────────────────────────
  'sari-beyaz-cift-kat-celenk':
    'Sarı ve beyaz çiçeklerden hazırlanan çift katlı fuar çelengi, iki kat halinde yükselen formuyla stant önünde uzaktan görülür. Sarı ton enerjik ve neşeli bir tebrik mesajı verir; firma adınız ve mesajınız saten şeritte yer alır.',
  'kirmizi-beyaz-cift-kat-celenk':
    'Kırmızı ve beyaz çiçeklerden hazırlanan çift katlı çelenk, Türk bayrağı renklerini çağrıştıran güçlü bir kontrast sunar. Açılış günü stant girişinde ve kırmızı tonlu kurumsal kimliklerde özellikle etkili durur.',
  'turuncu-tek-kat-celenk':
    'Turuncu gerberalarla kaplı damla biçimli tek katlı çelenk, çift katlı çelenklere göre daha az yer kaplar ama canlı rengiyle yine dikkat çeker. Dar stant girişleri ve birden fazla standa gönderilecek tebrikler için uygun bir seçimdir.',
  'beyaz-lilyum-prestij-ferforje':
    'Ferforje ayak üzerinde beyaz lilyumlar, beyaz çiçekler ve yeşilliklerle hazırlanan prestij aranjmanı, göz hizasında durduğu için kalabalık koridorlarda bile fark edilir. Beyaz tonları her stant tasarımına uyar; şeride firma adınız ve logonuz basılır.',
  'beyaz-yesil-ikiz-ferforje':
    'İki katlı ferforje üzerinde beyaz gerberalar ve yeşil yapraklarla hazırlanan bu ayaklı aranjman, en gösterişli stant girişi tebriklerimizdendir. Beyaz-yeşil renkleri ferah ve ciddi bir görünüm verir; büyük stantlar ve ana sponsor tebrikleri için uygundur.',
  'aycicegi-turuncu-ayakli':
    'Ayçiçekleri, turuncu güller ve gerberalardan oluşan bu ayaklı aranjman, sıcak sarı-turuncu tonlarıyla enerjik bir tebrik sunar. Uzun ayağı sayesinde stant girişinde göz hizasında durur; turuncu ve sarı kurumsal renklere özellikle yakışır.',
};
