# Ufuk Ötesi

Keşif gemisi **Anka**'nın köprüsünde geçen, tarayıcıda oynanan 3B uzay simülasyonu. Kurulum yok; WebGL 2 destekleyen güncel bir tarayıcı yeterli.

Kayıp gemi Turna'nın izini Güneş Sistemi'nden bir kara deliğin kıyısına kadar sürüyorsun. Yedi bölüm, seçimlerine bağlı üç son ve ardından serbest keşif var.

## Roller

| Rol | Bonus | Yetenek (B) |
|---|---|---|
| Kaptan | Diyaloglarda ek seçenekler | Tek Yürek: 12 sn boyunca her şey %35 güçlü |
| Pilot | %40 daha çevik ve hızlı gemi | Kaçınma Manevrası |
| Taktik Subayı | %40 ışın hasarı, geniş atış açısı | Tam Salvo: dört torpido |
| Bilim Subayı | İki kat hızlı, uzun menzilli tarama | Rezonans Darbesi: kalkan çökertir |
| Başmühendis | İki ek güç birimi, yavaş gövde onarımı | Acil Onarım |

Oyun sırasında 1–5 ile koltuk değiştirebilirsin. Boş kalan işleri mürettebat yürütür.

## Kontroller

| Tuş | İşlev |
|---|---|
| W/S, A/D, Q/E | Burun, dönüş, yatış |
| R/F, X | Gaz artır/azalt, dur |
| Fareyle sürükle, Z | Etrafa bak, ortala |
| Y | Sonraki hedef |
| O | Otopilot (yaklaş, yörünge, takip) |
| J | Akı Sürüşü ile hedefe git |
| Boşluk, C | Işın, torpido |
| K, H, L | Tara, çağrı gönder, kenetlen |
| M, V, U, Esc | Harita, görünüm, göstergeler, duraklat |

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
