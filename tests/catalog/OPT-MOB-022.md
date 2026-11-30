---
id: OPT-MOB-022
title: Sınav başına ayrı kayıt ve birden fazla sınavın eşitlenmesi
project: optik-sinav-kocu
line: mobile
type: automated
priority: critical
env: unit
status: passed
function: src/lib/store.ts#openExam
requirement: FR-007
---

## Amaç

Her sınavın çalışma verisi ayrı tutulur. Yanlışsa sınavların ilerlemesi karışır ya da birini sıfırlamak diğerini siler.

## Beklenen

- Bir sınavdaki değişiklik diğerine geçmez; yazma beklerken sınav değişse de her kayıt kendi anahtarına yazılır
- Bir sınavın kaydı bozuksa diğeri yine yüklenir
- Sıfırlama yalnızca seçilen sınavı siler; bildirim tercihi bütün sınavlarda ortaktır
- Eski biçimli bulut kaydı (yalnızca YDS) okunur
- Bulutta her sınav ayrı birleşir; bu sürümün tanımadığı sınavın verisi korunur
- Buluttaki kopya sıfırlanamazsa hata fırlatılır ve sonraki eşitleme kilitlenmez

## Adımlar

1. `openExam` ile sınav değiştir, `save`, `load` ve `resetExam` çağır, iki sınavın durumunu ve AsyncStorage anahtarlarını kontrol et.
2. Supabase istemcisini taklit et, tek ve çok sınavlı kayıtlarla `syncNow` ve `resetCloud` çağır, yazılan satırı kontrol et.
