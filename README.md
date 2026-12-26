# Ufuk Ötesi

Keşif gemisi **Anka**'nın köprüsünde geçen, tarayıcıda oynanan 3B uzay simülasyonu. Kurulum yok; WebGL 2 destekleyen güncel bir tarayıcı yeterli.

Kayıp gemi Turna'nın izini Güneş Sistemi'nden bir kara deliğin kıyısına kadar sürüyorsun. Yedi bölüm, seçimlerine bağlı üç son ve ardından serbest keşif var.

## Roller

Her rolün işi farklı; geri kalan görevleri mürettebat kendisi yapar.

| Rol | Senin işin | Yetenek |
|---|---|---|
| Kaptan | Dört subaya emir verirsin, adımlara sen karar verirsin; müzakerede ek seçenekler | Tek Yürek: 12 sn boyunca her şey güçlenir |
| Pilot | Gemiyi uçurur, akı koridorunda işareti halkada tutup hızlanırsın | Kaçınma Manevrası |
| Taktik Subayı | Ateş, torpido kilidi, kalkan yönü, düşmanın silahını ya da motorunu vurma | Tam Salvo |
| Bilim Subayı | Taramalarda frekans ve fazı elle yakalarsın | Rezonans Darbesi: kalkan çökertir |
| Başmühendis | Güç dağıtımı, reaktör ısısı, arızalı devrelerin onarımı | Acil Onarım |

Oyun sırasında menüden ya da 1–5 ile koltuk değiştirebilirsin.

## Kontroller

**Telefon ve tablet:** Alttaki panelde Radar, kendi işin ve Gemi sekmeleri var. Turuncu düğme her zaman sıradaki adımdır. Etrafa bakmak için ekranı sürükle.

**Bilgisayar:** Koltuğun önündeki ekranlara, tuşlara, gaz koluna ve yön çubuğuna fareyle tıkla ya da klavyeyi kullan.

| Tuş | İşlev |
|---|---|
| Enter | Sıradaki adım |
| Y, O, J | Sonraki hedef, otopilot, rotaya gir |
| K, H, L, B | Tara, çağrı, kenetlen, yetenek |
| M, V, Z, U, Esc | Harita, dış görünüm, ortala, göstergeler, duraklat |
| Pilot: W/A/S/D, Q/E, R/F/X | Yön, yatış, gaz |
| Taktik: Boşluk, C | Ateş, torpido |
| Bilim: A/D, W/S | Frekans, faz |
| Kaptan: Boşluk | Ateş serbest / ateş kes |

## Yerelde çalıştırma

```bash
python3 -m http.server 8317
```

Sonra `http://localhost:8317` adresini aç. (Dosyaya çift tıklamak çalışmaz; tarayıcılar modülleri `file://` üzerinden yüklemez.)

## Kaynaklar

- Gezegen ve Samanyolu dokuları: [Solar System Scope](https://www.solarsystemscope.com/textures/), CC BY 4.0. Samanyolu görseli küçültüldü.
- Dünya yükseklik ve yansıma haritaları: three.js örnekleri.
- [three.js](https://threejs.org) (MIT), Saira Semi Condensed yazı tipi (SIL OFL 1.1). Lisans metinleri `vendor/` içinde.
- Gemiler, istasyonlar, köprü, kurgusal gezegenler, sesler, müzik ve hikâye bu oyun için üretildi.

## Oyna

https://desigirci.github.io/ufuk-otesi/
