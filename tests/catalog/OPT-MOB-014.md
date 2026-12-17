---
id: OPT-MOB-014
title: Birleştirme (mergeStates) ayrıntıları
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/sync.ts#mergeStates
requirement: FR-007
---

## Amaç

Birleştirme (mergeStates) ayrıntıları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Aynı durumla birleştirmek veriyi çoğaltmaz
- upd eşitse yerel, upd yoksa uzak taraf yeni sayılır
- onboarded/tanima birinde doğruysa doğru kalır
- Silinenler listesi 200 ile sınırlanır; silinen yapılacak geri gelmez
- Aile, kelime ve konu kaydında çok kullanılan taraf kazanır, eşitlikte yeni taraf
- dayMode ve seen birleşir
- Girdi nesneleri değişmez
- Saat kayması: değişiklik damgası (nextUpd) hep önceki damgadan büyük; saati geride olan cihazın eşitlemeden sonraki değişikliği, saati ileride olan cihazın eski değerine kaybolmaz

## Adımlar

1. İki durum kur, mergeStates çağır, sonucu ve girdileri kontrol et.
