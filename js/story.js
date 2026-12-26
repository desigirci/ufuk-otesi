// Hikâye: her bölüm async bir senaryo; g.until() koşul sağlanınca devam eder.
import * as THREE from 'three';
const V = (x, y, z) => new THREE.Vector3(x, y, z);
export const ROLES = {
  kaptan: { ad: 'Kaptan', kisi: 'Ece Tunalı', yetenek: 'Tek Yürek', acik: '12 sn boyunca ateş gücü, kalkan dolumu ve hız %35 artar.', cd: 50, bio: 'Dört subayına emir verirsin: kim kovalar, neye ateş edilir, güç nereye gider. Müzakerede ek seçeneklerin var.' },
  pilot: { ad: 'Pilot', kisi: 'Kerem Sezgin', yetenek: 'Kaçınma Manevrası', acik: '5 sn boyunca gelen ateşin çoğundan sıyrılır, ileri atılır.', cd: 18, bio: 'Gemiyi sen uçurursun. Çatışmada manevra, yolculukta akı koridorunu tutturup hızlanma sende.' },
  taktik: { ad: 'Taktik Subayı', kisi: 'Zeynep Alkan', yetenek: 'Tam Salvo', acik: 'Hedefe stoktan düşmeden dört torpido gönderir.', cd: 32, bio: 'Işın, torpido kilidi ve kalkan yönü sende. Düşmanın silahını ya da motorunu seçip vurursun.' },
  bilim: { ad: 'Bilim Subayı', kisi: 'Ilgaz Soylu', yetenek: 'Rezonans Darbesi', acik: 'Hedefin kalkanını çökertir ve 10 sn silahlarını susturur.', cd: 34, bio: 'Sinyalin frekansını ve fazını elle yakalarsın. Çözdüğün düşmanın zayıf noktası ortaya çıkar.' },
  muhendis: { ad: 'Başmühendis', kisi: 'Baran Usta', yetenek: 'Acil Onarım', acik: 'Kalkana %40, gövdeye %25 anında destek.', cd: 38, bio: 'Gücü dağıtır, reaktörü soğutur, arızalı devreleri elle onarırsın. Gemiyi ayakta tutan sensin.' }
};
const OLD = V(0, 0, 0);

export class Story {
  constructor(g) { this.g = g; this.flags = {}; this.chapter = 0; }
  crew(r) { return this.g.role === r ? { ad: 'Gemi Bilgisayarı', tur: 'pc' } : { ad: ROLES[r].kisi, alt: ROLES[r].ad, tur: 'insan', rol: r }; }
  get ben() { return this.g.role === 'kaptan' ? 'Kaptan' : ROLES[this.g.role].ad; }
  async play(ch) {
    const g = this.g, run = ++g.run; const list = [this.c0, this.c1, this.c2, this.c3, this.c4, this.c5, this.c6, this.free];
    for (let i = ch; i < list.length; i++) { this.chapter = i; g.save(); await list[i].call(this); if (run !== g.run) return; g.fails = 0; }
  }
  say(who, text, choices) { return this.g.ui.dialog(who, text, choices); }
  title(n, t) { this.g.ui.chapter(n, t); return this.g.sleep(3.4); }
  need(sys) { if (this.g.world.id !== sys) this.g.enterSystem(sys); }

  async c0() {
    const g = this.g; this.need('sol'); g.placeAtSpawn(); await this.title('BÖLÜM 1', 'Rıhtımdan Ayrılış');
    const am = { ad: 'Amiral Nuray Tekin', alt: 'Dünya Keşif Birliği', tur: 'insan' };
    await this.say(am, `Anka, Hezarfen Kontrol. ${this.ben}, üç hafta önce keşif gemisi Turna derin uzaydan gelen tekrarlı bir sinyalin peşine düştü. Mürettebat ona "Fısıltı" adını takmıştı. Sonra sustular.`);
    await this.say(am, 'Turna\'da 84 kişi vardı. Akı Halkası taşıyan ikinci gemi sizsiniz; onlara yetişebilecek tek gemi de. İzlerini bulun ve onları eve getirin.', ['Anlaşıldı Amiral. Yola çıkıyoruz.']);
    await this.vardiya();
    g.ui.radio(this.crew('bilim'), 'Turna\'nın son mesajı Mars\'taki Ares Rölesi üzerinden geçmiş. Oradan başlayalım.');
    g.setTarget('ares'); await g.objective('Ares Rölesi\'ne git', () => g.near('ares', 700), 'ares');
    await g.objective('Ares Rölesi\'ni tara', () => g.scanned('ares'), 'ares');
    await this.say(this.crew('bilim'), 'Röle kayıtlarında Turna\'nın rotası var: önce Jüpiter, sonra Satürn halkaları. Ama ondan sonrası silinmiş. Dışarıdan silinmiş.'); g.reward(60, 20);
  }
  // Her rolün ilk işi farklı
  async vardiya() {
    const g = this.g, r = g.role, git = () => { g.ship.throttle = .8; };
    if (r === 'pilot') { g.ui.radio(this.crew('muhendis'), 'Rıhtım kelepçeleri açıldı, dümen sizde.'); g.prim = { label: 'Gazı aç', fn: () => { g.ship.throttle = .8; } }; await g.objective(g.flat ? 'Hezarfen\'den uzaklaş: gazı aç, soldaki kolla yön ver' : 'Hezarfen\'den uzaklaş: R ile gaz ver, W/A/S/D ile yön ver', () => g.ship.speed > 24); }
    if (r === 'kaptan') { g.ui.radio(this.crew('pilot'), 'Tüm istasyonlar hazır. Emrinizi bekliyoruz Kaptan.'); let e = 0; g.prim = { label: 'Rıhtımdan ayrıl emri ver', fn: () => { e = 1; g.prim = null; g.ui.radio(this.crew('pilot'), 'Emredersiniz. Kelepçeler açıldı, ileri.'); } }; await g.objective('Kalkış emrini ver', () => e); git(); }
    if (r === 'taktik') { g.ui.radio({ ad: ROLES.kaptan.kisi, tur: 'insan' }, 'Taktik, yola çıkmadan silahları görelim. İki talim hedefi bıraktık.'); await g.sleep(.5); g.drill(2); await g.objective(g.flat ? 'Talim hedeflerini vur: ATEŞ\'e basılı tut' : 'Talim hedeflerini vur: ATEŞ\'e ya da Boşluk\'a basılı tut', () => !g.hostiles.length); git(); }
    if (r === 'bilim') { g.ui.radio({ ad: ROLES.kaptan.kisi, tur: 'insan' }, 'Bilim, sensörleri kalibre edelim. Hezarfen\'i tara, sinyali yakala.'); g.world.find('hezarfen').scanned = false; g.setTarget('hezarfen'); await g.objective('Hezarfen\'i tara: iki dalgayı üst üste getir', () => g.scanned('hezarfen'), 'hezarfen'); git(); }
    if (r === 'muhendis') { g.ship.sys.engine = 35; g.ui.radio(this.crew('pilot'), 'Makine, motor devresinde arıza var. Kelepçeleri açamıyorum.'); g.prim = { label: 'Motor devresini onar', fn: () => g.fixStart('engine') }; await g.objective('Motor devresini onar: sayılara sırayla dokun', () => g.ship.sys.engine >= 85); git(); }
    g.prim = null; await g.sleep(r === 'pilot' ? .5 : 3);
  }
  async c1() {
    const g = this.g; this.need('sol'); await this.title('BÖLÜM 2', 'İmdat Çağrısı'); const at = V(-33800, -100, -10700);
    const f = g.spawn('freighter', { name: 'Karadeniz-7', faction: 'sivil', pos: at, hp: 260, sh: 60, tough: .12 }); const P = [0, 1].map(i => g.spawn('pirate', { name: 'Korsan ' + ['Çakal', 'Sırtlan'][i], faction: 'korsan', hostile: true, prey: f, pos: at.clone().add(V(120 - i * 260, 60, 130)), hp: 70, sh: 30, dmg: 5 }));
    await this.say({ ad: 'Karadeniz-7', alt: 'Yük gemisi', tur: 'insan' }, 'Duyan herkese! Burası yük gemisi Karadeniz-7, Jüpiter göktaşı kuşağındayız. Korsanlar ambarı kesiyor. On iki kişiyiz. Lütfen, biri...', ['Rotayı değiştirin, yardıma gidiyoruz.']);
    g.setTarget(f); await g.objective('Karadeniz-7\'nin yardımına git', () => g.dist(f) < 900 || f.dead, f);
    const c = await this.say({ ad: 'Korsan Çakal', alt: 'Kimliksiz tekne', tur: 'korsan' }, 'Vay, Birlik\'in parlak oyuncağı gelmiş. Bu ambar bizim. Dönüp gidersen seni görmemiş sayarız.', ['Silahlarınızı kapatın, yoksa biz kapatırız.', 'Mürettebatı bırakın, sizi takip etmeyelim.', ...(g.role === 'kaptan' ? ['[Kaptan] Arkamda bir filo var. Saymaya başlıyorum.'] : [])]);
    if (c === 2 || (c === 1 && Math.random() < .5)) { P[1].flee = true; P[1].hostile = false; g.ui.radio({ ad: 'Korsan Sırtlan', tur: 'korsan' }, 'Ben buna değmez derim. Çıkıyorum!'); } else g.ui.radio({ ad: 'Korsan Çakal', tur: 'korsan' }, 'Dilini yutmadan önce kaçacaktın!');
    g.setTarget(P[0]); g.ui.radio(this.crew('taktik'), 'Hedef kilitli. Savaş istasyonlarına!');
    await g.objective('Korsanları etkisiz hâle getir', () => P.every(p => p.dead || p.flee)); await g.sleep(2);
    if (!f.dead) { await this.say({ ad: 'Karadeniz-7', alt: 'Kaptan Halil Usta', tur: 'insan' }, 'Size bir can borçluyuz, hatta on iki. Şunu alın: Satürn\'den geçerken halkaların üstünde Birlik kodlu bir şamandıra gördük. Kimseye cevap vermiyordu.'); g.reward(180, 10); g.ship.torps = g.maxTorps; this.flags.karadeniz = 1; f.leave = true; }
    else { await this.say(this.crew('taktik'), 'Karadeniz-7\'yi kaybettik. Enkazdan kurtarılan seyir defterinde Satürn üstünde Birlik kodlu bir şamandıra kaydı var.'); g.reward(60, 5); }
  }
  async c2() {
    const g = this.g; this.need('sol'); await this.title('BÖLÜM 3', 'Halkaların Üstünde'); const p = g.spawn('probe', { name: 'Turna Şamandırası', faction: 'dkb', pos: V(20900, 2700, -46200), hp: 999, sh: 0, still: true });
    g.setTarget(p); await g.objective('Satürn\'deki şamandıraya git', () => g.dist(p) < 700, p); await g.objective('Şamandırayı tara', () => p.scanned, p);
    await this.say({ ad: 'Kaptan Sahra Aydın', alt: 'Turna · kayıt, 19 gün önce', tur: 'insan', kayit: 1 }, 'Bu kaydı bulan her kimse: Fısıltı bir mesaj değil, bir davet. Veyra sisteminden geçiyor ve Karanlık Göz\'de bitiyor. Yalnız değiliz. Kezzar da onu duymuş.');
    const k = g.spawn('raider', { name: 'Kezzar Akıncısı', faction: 'kezzar', pos: p.pos.clone().add(V(420, 160, 380)), hp: 95, sh: 60, dmg: 6 }); g.boom(k.pos, 12, '#ff7040', true); g.audio.play('alert'); g.setTarget(k);
    const c = await this.say({ ad: 'Akıncı Vorn', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'O şamandıra Hanedan malıdır, yumuşak derili. Kaydı sil ve evine dön.', ['Bu gemi bizim, kayıt da öyle. Geri çekil.', 'Sinyali siz de arıyorsunuz. Neden?', ...(g.role === 'kaptan' ? ['[Kaptan] Kaydın bir kopyasını al. Savaşmak zorunda değiliz.'] : [])]);
    if (c === 1) { this.flags.neden = 1; await this.say({ ad: 'Akıncı Vorn', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Çünkü o kapı bize dünyamızı borçlu. Konuşma bitti.'); }
    if (c === 2) { this.flags.baris = (this.flags.baris || 0) + 1; await this.say({ ad: 'Akıncı Vorn', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Bir düşman bana hiç bir şey vermemişti. Bunu komutana anlatacağım. Bugün ölmüyorsun.'); k.flee = true; }
    else { k.hostile = true; await g.objective('Kezzar akıncısını durdur', () => k.dead, k); await g.sleep(1.5); g.reward(140, 10); }
    g.unlock('veyra'); await this.say(this.crew('muhendis'), 'Akı Halkası dolu. Veyra 41 ışık yılı uzakta; bu halka onu bir dakikadan kısa sürede geçer. Ya da bizi atomlarımıza ayırır.', ['Veyra\'ya sıçrayalım.']);
    await g.objective('Akı Halkası ile Veyra\'ya sıçra', () => g.world.id === 'veyra');
  }
  async c3() {
    const g = this.g; this.need('veyra'); await this.title('BÖLÜM 4', 'Selen Kovanı'); const L = { ad: 'Oluen', alt: 'Lumari Işık Sözcüsü', tur: 'lumari' };
    const l = g.spawn('lumari', { name: 'Lumari Yelkenlisi', faction: 'lumari', pos: g.ship.pos.clone().add(g.fwd().multiplyScalar(420)).add(V(90, 50, 0)), hp: 160, sh: 120, dmg: 5 });
    const c = await this.say(L, 'Küçük, hızlı ve gürültülüsünüz. Sizden önceki de öyleydi. Turna\'yı arıyorsunuz. Biz ona yol gösterdik ve şimdi pişmanız.', ['Barış için geldik. Bize ne olduğunu anlatın.', 'Turna\'ya ne yaptınız?', 'Güzel gemi. Işık yelkeni mi o?']);
    this.flags.lumari = [2, 0, 3][c]; await this.say(L, ['Barış bir söz değil, bir alışkanlıktır. Kovan\'a yanaşın, konuşalım.', 'Öfkeniz korkudan. Yine de Kovan\'a gelin.', '(Kahkahaya benzeyen bir ışık titreşimi) Sizi sevdim. Kovan\'a buyurun.'][c]); l.leave = true;
    g.setTarget('kovan'); await g.objective('Selen Kovanı\'na yaklaş ve kenetlen', () => this.flags.docked === 'kovan', 'kovan');
    await this.say(L, 'Fısıltı, İlkler\'in kapısından gelir. Kapı her uygarlığa kendi şarkısıyla seslenir. Kezzar onu zorla açmak istiyor; zorlanan bir kapı bu yıldızı da yutar.');
    await this.say(L, 'Issa\'daki harabede kapının dili yazılı. Onu okuyabilirseniz, kapıyla konuşabilirsiniz.', ['Harabeyi tarayacağız.']);
    g.setTarget('harabe'); await g.objective('Issa Harabesi\'ne git', () => g.near('harabe', 750), 'harabe'); await g.objective('Harabeyi tara', () => g.scanned('harabe'), 'harabe');
    await this.say(this.crew('bilim'), 'Bu bir yazı değil, bir akort. Kapı, birden fazla geminin aynı frekansta durmasını istiyor. Tek başına açılamaz... İlkler onu kimse yalnız kullanamasın diye yapmış.'); this.flags.anahtar = 1; g.reward(100, 60);
  }
  async c4() {
    const g = this.g; this.need('veyra'); await this.title('BÖLÜM 5', 'Kovan Kuşatması'); const s = g.world.find('kovan').pos; g.audio.play('alert');
    await this.say({ ad: 'Oluen', alt: 'Lumari Işık Sözcüsü', tur: 'lumari' }, 'Anka! Kezzar gemileri Kovan\'da. Anahtarı istiyorlar. Bizim savaş gemimiz yok, yalnızca bahçıvanlarımız var.', ['Dayanın, geliyoruz.']);
    const K = [0, 1, 2].map(i => g.spawn('raider', { name: 'Akıncı ' + ['Dazk', 'Murr', 'Teshk'][i], faction: 'kezzar', pos: s.clone().add(V(330 - i * 240, 90 + i * 50, 460 + i * 40)), hp: 90, sh: 55, dmg: 6 })); const A = [0, 1].map(i => g.spawn('lumari', { name: 'Lumari Muhafızı', faction: 'lumari', pos: s.clone().add(V(-160 + i * 300, 30, 330)), hp: 170, sh: 130, dmg: 4, fight: true }));
    g.setTarget('kovan'); await g.objective('Selen Kovanı\'na dön', () => g.near('kovan', 950), 'kovan');
    const c = await this.say({ ad: 'Komutan Drazhan', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Birlik gemisi. Anahtar sende, biliyorum. Ver, Kovan\'ı bağışlayayım.', ['Sivillere ateş edenle pazarlık olmaz.', 'Kapı tek gemiyle açılmaz. Bizi dinle.', ...(this.flags.baris ? ['Vorn\'a sor. Biz sözümüzü tutarız.'] : [])]);
    if (c === 1) { this.flags.baris = (this.flags.baris || 0) + 1; await this.say({ ad: 'Komutan Drazhan', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Yalan söylüyorsan güzel yalan. Ama emir emirdir. Akıncılar, saldırın!'); }
    if (c === 2) { this.flags.baris++; K[2].flee = true; await this.say({ ad: 'Komutan Drazhan', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Vorn sizden söz etti... Bir gemiyi geri çekiyorum. Gerisi onuruyla dövüşecek.'); }
    K.forEach(k => { if (!k.flee) k.hostile = true; }); g.setTarget(K[0]); await g.objective('Selen Kovanı\'nı savun', () => K.every(k => k.dead || k.flee)); await g.sleep(2);
    await this.say({ ad: 'Oluen', alt: 'Lumari Işık Sözcüsü', tur: 'lumari' }, 'Bahçemiz ayakta. Kalkanlarınıza bizim ışığımızdan ördük. Drazhan Karanlık Göz\'e kaçtı. Turna da orada, kapının önünde.'); g.ship.up.shield++; g.applyUp(); g.ship.shield = g.maxShield; g.reward(220, 20); A.forEach(a => a.leave = true); g.unlock('goz');
    await g.objective('Hazırlan (Kovan\'da onarım yapabilirsin), sonra Karanlık Göz\'e sıçra', () => g.world.id === 'goz');
  }
  async c5() {
    const g = this.g; this.need('goz'); await this.title('BÖLÜM 6', 'Karanlık Göz'); g.ui.radio(this.crew('bilim'), 'Şuna bakın... Işık bile etrafında eğiliyor. Ufka 3000 kilometreden fazla yaklaşmayalım.');
    g.setTarget('turna'); await g.objective('Turna\'nın sürüklendiği noktaya git', () => g.near('turna', 700), 'turna'); await g.objective('Turna\'yı tara', () => g.scanned('turna'), 'turna');
    await this.say({ ad: 'Kaptan Sahra Aydın', alt: 'Turna · zayıf sinyal', tur: 'insan' }, 'Anka... gerçekten siz misiniz? 71 kişiyiz, yedek güçle idare ediyoruz. Yaklaşın, tahliye kapsüllerini fırlatalım.');
    await g.objective('Turna\'ya 180 metreye kadar yaklaş', () => g.near('turna', 180), 'turna'); g.boom(g.world.find('turna').pos, 5, '#9fd4ff', true); g.audio.play('confirm'); await g.sleep(1.5);
    await this.say({ ad: 'Kaptan Sahra Aydın', alt: 'Anka güvertesi', tur: 'insan' }, 'Hepimiz bordadayız. Dinleyin: Kezzar canavar değil. Şuradaki ölü gezegen, Eşik, onların eviydi. Kapıyı açıp geçmişi geri almak istiyorlar.'); g.reward(200, 40); this.flags.turna = 1;
    const c = await this.say({ ad: 'Kaptan Sahra Aydın', alt: 'Anka güvertesi', tur: 'insan' }, 'Eşik\'i tararsak ellerinde ne kaldığını görürüz. Belki bu, Drazhan\'la konuşacak bir şey verir. Yoksa doğruca kapıya mı?', ['Önce Eşik\'i tarayalım.', 'Zaman yok, doğruca kapıya.']);
    if (c === 0) { g.setTarget('esik'); await g.objective('Eşik\'e git ve tara', () => g.scanned('esik'), 'esik'); this.flags.esik = 1; await this.say(this.crew('bilim'), 'Kabuğun altında bir sığınak var. Dokuz milyon uyku hücresi, hepsi çalışıyor. Kezzar halkı ölmemiş... Drazhan bunu bilmiyor.'); g.reward(80, 80); }
  }
  async c6() {
    const g = this.g; this.need('goz'); await this.title('BÖLÜM 7', 'Fısıltı Kapısı'); const k = g.world.find('kapi'), D = { ad: 'Komutan Drazhan', alt: 'Amiral gemisi Hüküm', tur: 'kezzar' };
    const F = g.spawn('flagship', { name: 'Hüküm', faction: 'kezzar', pos: k.pos.clone().add(V(260, 60, 420)), hp: 340, sh: 200, dmg: 8 }); const R = [0, 1].map(i => g.spawn('raider', { name: 'Muhafız ' + ['Ark', 'Gor'][i], faction: 'kezzar', pos: k.pos.clone().add(V(-120 + i * 520, 120, 560)), hp: 90, sh: 55, dmg: 3.6 }));
    g.setTarget('kapi'); await g.objective('Fısıltı Kapısı\'na git', () => g.near('kapi', 1300), 'kapi'); const ok = this.flags.esik || (this.flags.baris || 0) >= 2;
    const c = await this.say(D, 'Buraya kadar geldiniz. Kapıyı açacağım ve halkımı küllerinden çıkaracağım. Önümde durmayın.', ['Kapıyı zorlarsan iki sistem birden ölür. Seni durduracağım.', ok ? (this.flags.esik ? 'Halkın yaşıyor, Drazhan. Eşik\'in altında dokuz milyon kalp atıyor.' : 'Kapı iki gemi istiyor. Birlikte açalım.') : 'Bunu konuşarak çözebiliriz.']);
    let end;
    if (c === 1 && ok) {
      await this.say(D, this.flags.esik ? '...Bu verileri uydurmuş olamazsın. Bu, annemin sığınağının mührü. Otuz yıl boyunca bir mezarın yanından geçmişim.' : 'Otuz yıldır kimse bana "birlikte" demedi. Peki. Ama ihanet edersen ilk sen ölürsün.'); await this.say(D, 'Söyle Anka. Ne yapmam gerekiyor?', ['Yanımda dur ve frekansıma katıl.']);
      F.faction = 'kezzar'; F.still = true; await g.objective('Kapının önüne geç (400 metre)', () => g.near('kapi', 400), 'kapi'); await g.objective('Kapıyı akort et', () => g.scanned('kapi'), 'kapi'); end = 'baris';
    } else {
      if (c === 1) await this.say(D, 'Söz... Halkım sözle ölmedi. Topçular!'); F.still = true; R.forEach(s => s.hostile = true); g.setTarget(R[0]); g.audio.play('alert');
      if (this.flags.lumari >= 2) { for (let i = 0; i < 2; i++) g.spawn('lumari', { name: 'Lumari Muhafızı', faction: 'lumari', pos: g.ship.pos.clone().add(V(-90 + i * 180, 50, 60)), hp: 220, sh: 160, dmg: 6, fight: true }); g.ui.radio({ ad: 'Oluen', tur: 'lumari' }, 'Bahçıvanlar dövüşmeyi öğrendi. Yanınızdayız, Anka.'); }
      await g.objective('Muhafızları etkisiz hâle getir', () => R.every(s => s.dead)); g.ui.radio(this.crew('muhendis'), 'Hüküm dönüyor! Kalkanlara yedek güç veriyorum.'); g.ship.shield = g.maxShield; g.ship.torps = Math.max(g.ship.torps, 6); await g.sleep(4); F.still = false; F.hostile = true; g.setTarget(F); g.audio.play('alert'); await g.objective('Hüküm\'ü durdur', () => F.dead, F); await g.sleep(3);
      const e = await this.say(this.crew('bilim'), 'Kapı hâlâ açık bir soru gibi titreşiyor. Akordu bilen yalnız biziz. Onu mühürleyebiliriz ya da dinlemeye devam edebiliriz.', ['Mühürle. Kimse hazır değil.', 'Dinleyelim. Bunun için geldik.']); end = e ? 'dinle' : 'muhur';
    }
    const o = k.mesh.userData.open; g.audio.play('jump'); g.tween(4, t => o.value = end === 'muhur' ? (1 - t) * 2 - .25 * t : t * 2.6); await g.sleep(5);
    this.flags.son = end; g.unlock('goz'); const T = {
      baris: ['Birlikte', 'İki gemi aynı frekansta durdu ve kapı ilk kez şarkı söylemek yerine cevap verdi. Eşik\'in uyuyanları uyandırıldı. Hanedan, Birlik ve Lumari ilk ortak haritayı çizdi; haritanın adını Turna koydular.'],
      muhur: ['Sessizlik', 'Kapı karardı ve Fısıltı sustu. Turna\'nın mürettebatı eve döndü. Bazı geceler Anka\'nın sensörleri hâlâ boşluğa kulak kabartıyor; belki bir gün, hazır olunca.'],
      dinle: ['Davet', 'Kapı açıldı ve arkasında bin yıldızın ışığı vardı. İlk mesaj tek kelimeydi: "Nihayet." Turna eve döndü; Anka\'nın yolculuğu ise asıl şimdi başlıyor.'] }[end];
    await g.ui.ending(T[0], T[1]); g.reward(500, 100);
  }
  async free() {
    const g = this.g; ['sol', 'veyra', 'goz'].forEach(s => g.unlock(s)); g.enc = true; g.ui.radio(this.crew('pilot'), 'Bundan sonrası serbest keşif. Haritadan istediğimiz yere gidebiliriz.');
    const all = ['dunya', 'ay', 'venus', 'mars', 'jupiter', 'saturn', 'neptun', 'lumar', 'issa', 'kor', 'oru', 'esik', 'kul'];
    await g.objective(() => `Serbest keşif: gezegenleri tara (${all.filter(x => g.catalog[x]).length}/${all.length})`, () => all.every(x => g.catalog[x])); await this.say({ ad: 'Amiral Nuray Tekin', alt: 'Dünya Keşif Birliği', tur: 'insan' }, 'Kataloğu tamamladınız. Akademi\'de bir amfiye geminizin adını verdik. İyi seyirler, Anka.'); await g.objective('Serbest keşif: yolculuğun tadını çıkar', () => false);
  }

  // ---- Yolda rastgele karşılaşmalar ----
  async encounter() {
    const g = this.g, at = d => g.ship.pos.clone().add(g.fwd().multiplyScalar(d)).add(V(Math.random() * 160 - 80, Math.random() * 80 - 40, Math.random() * 160 - 80)), sys = g.world.id;
    const pool = { sol: ['korsan', 'devriye', 'ariza', 'anomali'], veyra: ['tuccar', 'korsan', 'kezzar', 'anomali'], goz: ['kezzar', 'anomali', 'tuccar'] }[sys], t = pool[Math.random() * pool.length | 0];
    if (t === 'korsan') { g.audio.play('alert'); g.ui.radio(this.crew('taktik'), 'Pusu! Akı alanımızı bozdular, korsan tekneleri geliyor.'); const n = 1 + (Math.random() < .5); const P = []; for (let i = 0; i < n; i++) P.push(g.spawn('pirate', { name: 'Korsan ' + ['Akbaba', 'Kuzgun'][i], faction: 'korsan', hostile: true, pos: at(480), hp: 65, sh: 30, dmg: 5 })); g.setTarget(P[0]); await g.until(() => P.every(p => p.dead || p.gone)); g.reward(110, 5); g.ui.radio(this.crew('taktik'), 'Alan temiz. Yola devam edebiliriz.'); }
    else if (t === 'devriye') { const f = g.spawn('frigate', { name: 'DKB Kartal', faction: 'dkb', pos: at(300), hp: 200, sh: 150, dmg: 6, fight: true }); await this.say({ ad: 'DKB Kartal', alt: 'Devriye fırkateyni', tur: 'insan' }, 'Anka, burası devriye gemisi Kartal. Yolunuz açık. Mühimmat ihtiyacınız var mı?', ['Birkaç torpido iyi olur.', 'İyiyiz, sağ olun. İyi nöbetler.']) === 0 ? (g.ship.torps = Math.min(g.maxTorps, g.ship.torps + 4)) : g.reward(0, 10); f.leave = true; }
    else if (t === 'tuccar') { const f = g.spawn('lumari', { name: 'Gezgin Tüccar', faction: 'lumari', pos: at(280), hp: 150, sh: 100, dmg: 4 }); const c = await this.say({ ad: 'Ilien', alt: 'Lumari tüccarı', tur: 'lumari' }, 'Yolcular! Işığım var, onarımım var, dedikodum var. Hangisini istersiniz?', ['Gövde onarımı (80 kredi)', 'Dedikodu lütfen.', 'Bugün değil, iyi yolculuklar.']); if (c === 0) { if (g.ship.credits >= 80) { g.ship.credits -= 80; g.ship.hull = 100; g.ui.toast('Gövde onarıldı'); } else g.ui.toast('Yeterli kredi yok'); } if (c === 1) { g.reward(0, 15); await this.say({ ad: 'Ilien', alt: 'Lumari tüccarı', tur: 'lumari' }, 'Kezzar akıncıları kalkanları inince korkar. Bilim subayınıza söyleyin, rezonans onların zayıf yeridir.'); } f.leave = true; }
    else if (t === 'kezzar') { const k = g.spawn('raider', { name: 'Kezzar Devriyesi', faction: 'kezzar', pos: at(460), hp: 85, sh: 50, dmg: 6 }); g.setTarget(k); if (this.flags.son === 'baris') { await this.say({ ad: 'Akıncı Vorn', alt: 'Kezzar Hanedanı', tur: 'kezzar' }, 'Anka! Eşik\'te yeğenim uyandı. Adını senin geminden aldı. Yolun açık olsun.'); k.leave = true; } else { const c = await this.say({ ad: 'Kezzar Devriyesi', alt: 'Hanedan sınırı', tur: 'kezzar' }, 'Hanedan sularındasın. Geçiş bedeli yüz kredi, ya da gemin.', ['Bedeli öde (100 kredi)', 'Geçeceğiz. Bedelsiz.']); if (c === 0 && g.ship.credits >= 100) { g.ship.credits -= 100; k.leave = true; } else { k.hostile = true; await g.until(() => k.dead || k.gone); g.reward(120, 5); } } }
    else if (t === 'ariza') { const f = g.spawn('freighter', { name: 'Yük Gemisi Poyraz', faction: 'sivil', pos: at(420), hp: 200, sh: 20, still: true }); g.setTarget(f); if (await this.say({ ad: 'Poyraz', alt: 'Yük gemisi', tur: 'insan' }, 'Reaktörümüz söndü, hava altı saatlik. Yakına gelip teşhis taraması yapabilir misiniz?', ['Elbette, yaklaşıyoruz.', 'Konumunuzu Birlik\'e iletiyoruz.']) === 0) { g.ui.radio(this.crew('muhendis'), 'Poyraz\'ı hedefleyip tarayın, arızayı uzaktan bulurum.'); await g.until(() => f.scanned || f.dead || f.gone); if (f.scanned) { g.reward(130, 20); g.ui.radio({ ad: 'Poyraz', tur: 'insan' }, 'Reaktör tuttu! Anka, bizden bir çay borcunuz... yani alacağınız olsun.'); f.still = false; f.leave = true; } } else f.leave = true; }
    else { const p = g.spawn('probe', { name: 'Bilinmeyen Anomali', faction: 'antik', pos: at(330), hp: 999, sh: 0, still: true }); g.setTarget(p); g.ui.radio(this.crew('bilim'), 'Akı alanında bir pürüz var. Yapay bir nesne. Tarayalım mı?'); await g.until(() => p.scanned || p.gone); if (p.scanned) { g.reward(40, 35); g.ui.radio(this.crew('bilim'), ['İçinde bir yıldız haritası var, 12 bin yıl önceki hâliyle.', 'Bir müzik kutusu bu. Yedi notalı, sekizincisi hep eksik.', 'Üzerinde el izleri var. Altı parmaklı.'][Math.random() * 3 | 0]); p.leave = true; } }
  }
}
