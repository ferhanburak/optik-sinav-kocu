---
id: OPT-MOB-016
title: Tarih ve biçim yardımcıları
project: optik-sinav-kocu
line: mobile
type: automated
priority: medium
env: unit
status: passed
function: src/lib/dates.ts#addDays
requirement: FR-012
---

## Amaç

Tarih ve biçim yardımcıları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- addDays ay, yıl ve artık yılı geçer
- diffDays işaretli ve yaz saatinden etkilenmez
- isYmd/isHm geçersiz girdiyi reddeder
- mmss, hhmmss, pct sıfıra bölmez
- fmtDate/fmtShort Türkçe adlar
- uid benzersiz, shuffle girdiyi bozmaz

## Adımlar

1. Her yardımcıyı normal, sınır ve geçersiz girdiyle çağır.
