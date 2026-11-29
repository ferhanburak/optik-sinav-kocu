---
id: OPT-MOB-018
title: Kelime listesi: içe aktarma, ekleme, Leitner kutuları
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: src/lib/engine.ts#importVocab
requirement: FR-004
---

## Amaç

Kelime listesi: içe aktarma, ekleme, Leitner kutuları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Geçerli satırlar ve 🔹 edat satırı alınır, bozuk satır atlanır
- Aynı kelime (harf farkı dahil) eklenmez
- Tab ayırıcı çalışır, kelime içindeki tire bölmez
- Yeni kart kutu 0, yarın vadeli
- vocabAnswer kutuyu 0–4 arasında ilerletir, yanlışta 0'a atar
- Bilinmeyen kimlik hata vermez

## Adımlar

1. Metin içe aktar, kartları cevapla, S.vocab değerlerini kontrol et.
