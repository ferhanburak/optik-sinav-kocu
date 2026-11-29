---
id: OPT-MOB-013
title: Bulut oturumu: resetCloud, signOut, signInGoogle
project: optik-sinav-kocu
line: mobile
type: automated
priority: high
env: unit
status: passed
function: src/lib/cloud.ts#resetCloud
requirement: FR-008
---

## Amaç

Bulut oturumu: resetCloud, signOut, signInGoogle. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- resetCloud girişliyken buluttaki kopyayı boş durumla değiştirir
- Oturum yokken resetCloud bir şey yazmaz
- signOut Supabase oturumunu kapatır
- Kullanıcı Google penceresini kapatırsa kod takası yapılmaz
- Başarılı dönüşte kod oturuma çevrilir
- Dönüş adresinde kod yoksa takas yapılmaz

## Adımlar

1. Supabase ve tarayıcı oturumunu taklit et; her fonksiyonu çağır, auth çağrılarını kontrol et.
