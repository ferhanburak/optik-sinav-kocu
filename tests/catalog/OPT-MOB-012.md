---
id: OPT-MOB-012
title: Bulut eşitlemesi (syncNow): çekme, birleştirme, yazma, hata
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/cloud.ts#syncNow
requirement: FR-007
---

## Amaç

Bulut eşitlemesi (syncNow): çekme, birleştirme, yazma, hata. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Oturum yokken hiçbir istek yapılmaz
- Bulutta veri yoksa yerel durum kullanıcı kimliğiyle yazılır
- Cihaz bu hesapla ilk kez eşitleniyorsa profil buluttan gelir, yerel kayıtlar kaybolmaz
- Sonraki eşitlemede daha yeni olan yerel profil kazanır
- Okuma hatasında buluta yazılmaz
- Yazma hatası dışarı fırlatılmaz

## Adımlar

1. Supabase istemcisini taklit et, `signIn` ile oturum aç, `syncNow` çağır, yazılan satırı ve yerel durumu kontrol et.
