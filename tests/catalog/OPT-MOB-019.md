---
id: OPT-MOB-019
title: Konu ilerlemesi: advanceTopic, jumpTopic, applyTopicResult, skipTopic
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/plan.ts#applyTopicResult
requirement: FR-003
---

## Amaç

Konu ilerlemesi: advanceTopic, jumpTopic, applyTopicResult, skipTopic. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

## Beklenen

- advanceTopic atlananı geçer, sonda null döner
- jumpTopic bilinmeyen kimlikte değiştirmez
- 4'ten az soruda karar yok
- %70 geçer, %50–69 gap/retry, %50 altı retry
- İkinci başarısız denemede weakpass ve aile yoklaması bugüne çekilir
- En iyi sonuç korunur
- Aktif konu atlanamaz; atlama geri alınabilir, testle geçilen konu geri alınamaz

## Adımlar

1. S.topics ve S.topicLog'u hazırla, fonksiyonları çağır, sonucu kontrol et.
