---
id: OPT-MOB-015
title: Uygulama durumu: normalize, save, load, kırpma
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/store.ts#normalize
requirement: FR-006
---

## Amaç

Uygulama durumu: normalize, save, load, kırpma. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Bozuk girdi varsayılan duruma döner
- Eksik alanlar varsayılanla tamamlanır; aktif konu yoksa sıradaki açılır
- save upd'yi günceller, abonelere haber verir ve 400 ms sonra yazar
- Kayıt listeleri üst sınırlara kırpılır, eski seen kayıtları silinir
- replaceState yerel değişiklik sayılmaz
- load bozuk JSON'da varsayılana döner
- resetAll her şeyi sıfırlar

## Adımlar

1. Sahte zamanlayıcıyla durumu değiştir, save/load/normalize çağır ve AsyncStorage'ı kontrol et.
