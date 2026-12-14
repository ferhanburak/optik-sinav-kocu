---
id: OPT-MOB-024
title: YÖKDİL alanları (fen, sağlık, sosyal) ve alana göre soru seçimi
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: src/lib/engine.ts#pickBank
requirement: FR-001
---

## Amaç

YÖKDİL'de seçilen alanın soruları önce gelir. Yanlışsa kullanıcı kendi alanı yerine başka alanın parçalarıyla çalışır.

## Beklenen

- Eski soruların alan etiketleri bankadaki sorulara karşılık gelir; bir parçanın bütün soruları aynı alandadır
- Her alanda art arda üç tam denemenin okuma, cloze, cümle tamamlama, çeviri, paragraf tamamlama ve anlamı bozan cümle bölümlerinin tamamı o alandandır
- Görülmemiş soru, alan uyumundan önce gelir: ikinci ve üçüncü deneme tekrarsızdır
- Alan seçilmediyse ya da sınav YDS ise alan önceliği uygulanmaz

## Adımlar

1. `openExam("yokdil")` ile sınavı aç, `profile.alan` ayarla, `buildMock` sonuçlarının `fld` alanlarını kontrol et.
