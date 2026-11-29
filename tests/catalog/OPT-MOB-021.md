---
id: OPT-MOB-021
title: Seri, telafi günü ve seviye testi sonucu
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: src/lib/engine.ts#streakDays
requirement: FR-005
---

## Amaç

Seri, telafi günü ve seviye testi sonucu. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Seri bugün yoksa dünden sayar, boşlukta kesilir
- Telafi: onboarding yoksa false; dün çalışma günü değilse false; atlandıysa true
- Eski oturum varken dün oturum yoksa telafi
- placementApply doğru sayısını, oturumu ve onboarding'i yazar

## Adımlar

1. Oturum tarihleri ve profil günleri hazırla, fonksiyonları çağır.
