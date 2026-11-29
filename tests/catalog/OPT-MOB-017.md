---
id: OPT-MOB-017
title: Soru kartı akışı ve ışık güncellemesi (cardPick, famUpdate)
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/engine.ts#cardPick
requirement: FR-002
---

## Amaç

Soru kartı akışı ve ışık güncellemesi (cardPick, famUpdate). Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Bilinmeyen aile null döner
- Işık ve yoklama günü kuralları (1/2/7 gün)
- Emin değilim + doğru seri saymaz
- İlk seçim doğruysa hata kaydı yok
- İlk yanlışta ikinci deneme, sonra hata defterine yazılır
- Aynı yanlış şık tekrar seçilirse yok sayılır; biten karta tıklanamaz
- saveDiag notları birleştirir

## Adımlar

1. Soru kartı durumu oluştur, cardPick ile şık seç, S.attempts/S.mistakes/S.fams değerlerini kontrol et.
