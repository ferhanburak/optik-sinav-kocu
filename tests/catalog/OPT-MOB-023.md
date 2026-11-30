---
id: OPT-MOB-023
title: Sınava özel kurallar (YDS ve YÖKDİL dağılımı, konular, ortak banka)
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: src/lib/engine.ts#buildMock
requirement: FR-001
---

## Amaç

Denemeler, konular ve alıştırmalar açık sınavın kurallarına uyar. Yanlışsa kullanıcı sınavında olmayan soru tipine çalışır.

## Beklenen

- İki sınavın tam denemesi de 80 soru ve kendi dağılımındadır
- YÖKDİL'de diyalog ve restatement sorusu ya da konusu yoktur
- YÖKDİL'de 5 okuma parçası ve parça başına 3 soru vardır; çevirinin ilk 6 sorusu İngilizceden Türkçeye, son 6 sorusu Türkçeden İngilizceyedir
- Art arda iki YÖKDİL tam denemesinde ortak soru yoktur
- YÖKDİL'de her hata türü için 3 soruluk alıştırma kurulabilir
- YDS dağılımı değişmez
- Bir sınavda görülen soru diğerinde de görülmüş sayılır

## Adımlar

1. `openExam` ile sınav seç, `buildMock`, `drillQuestions` ve `advanceTopic` sonuçlarını `RULES` ile karşılaştır.
