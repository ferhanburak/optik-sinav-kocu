---
id: OPT-MOB-025
title: Ekran akışları (sınav ekleme, oturum, deneme)
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: App.tsx#App
requirement: FR-001
---

## Amaç

Uygulama ekranları gerçek düğmelerle uçtan uca çalışır. Yanlışsa kullanıcı sınav ekleyemez, oturumu ya da denemeyi bitiremez ve sonuç kaydedilmez.

## Beklenen

- "Sınavlarım" ekranında YÖKDİL eklenince alan sorulur; Sağlık seçilince alan kaydedilir, pencere kapanır ve sınavın ana ekranı açılır
- Bugün › Başla ile açılan günün oturumu (ısınma, kelimeler, test) ekrandaki düğmelerle analiz adımına kadar ilerler; oturum bir kez kaydedilir, Bitir oynatıcıyı kapatır
- Deneme › Mini deneme › Denemeyi başlat ile açılan deneme bir soru cevaplanıp iki aşamalı Bitir onayıyla bitirilir; sonuç ekranı açılır ve 20 soruluk deneme kaydedilir

## Adımlar

1. `@testing-library/react-native` ile `App`'i çiz (güvenli alan, bildirim ve bulut taklit edilir).
2. Düğmelere erişilebilirlik etiketi ya da yazısıyla bas; `S` durumunu ve ekrandaki yazıları kontrol et.
