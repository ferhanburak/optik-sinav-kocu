---
id: OPT-MOB-020
title: Telefon hatırlatıcıları (syncReminders)
project: optik-sinav-kocu
line: mobile
type: automated
priority: medium
env: unit
status: passed
function: src/lib/notify.ts#syncReminders
requirement: FR-010
---

## Amaç

Telefon hatırlatıcıları (syncReminders). Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- Her çalışma günü, kelime ve defter için birer bildirim kurulur
- Hatırlatıcı kapalıysa eskiler silinir, yenisi kurulmaz
- İzin yok ve sorulmayacaksa false, hiçbir şey silinmez
- İzin reddedilirse false
- Hata fırlatılmaz, false döner

## Adımlar

1. expo-notifications'ı taklit et, profil ayarlarıyla syncReminders çağır, zamanlanan tetikleyicileri kontrol et.
