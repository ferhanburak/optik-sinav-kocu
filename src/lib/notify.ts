// Telefon hatırlatıcıları: eklenen her sınav için günlük oturum (çalışma günleri), kelime tekrarı (her gün), haftalık defter
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import { examName } from "../data/exams";
import { myExams } from "./nav";
import { stateOf } from "./store";

Notifications.setNotificationHandler({
  handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
});

const hm = (t: string) => {
  const [hour, minute] = t.split(":").map(Number);
  return { hour, minute };
};

/** Eklenen sınavların ayarlarındaki saatlere göre bütün hatırlatıcıları yeniden kurar. Dönüş: izin verildi mi */
export async function syncReminders(ask = true): Promise<boolean> {
  try {
    const on = myExams().map((id) => ({ id, p: stateOf(id).profile })).filter((x) => x.p.remind);
    let perm = await Notifications.getPermissionsAsync();
    if (!perm.granted && !ask) return false;
    await Notifications.cancelAllScheduledNotificationsAsync();
    if (!on.length) return true;
    if (!perm.granted) perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) return false;
    if (Platform.OS === "android")
      await Notifications.setNotificationChannelAsync("hatirlatici", { name: "Hatırlatıcılar", importance: Notifications.AndroidImportance.HIGH });
    const W = Notifications.SchedulableTriggerInputTypes.WEEKLY;
    const channelId = "hatirlatici";
    const set = new Set<string>(); // iki sınavın kelime ya da defter saati aynıysa tek bildirim yeter
    const once = (k: string) => !set.has(k) && !!set.add(k);
    for (const { id, p } of on) {
      for (const d of p.days)
        await Notifications.scheduleNotificationAsync({
          content: { title: `${examName(id)} oturumu zamanı`, body: `Günlük oturum: ${p.dailyMin} dk. Isınma, kelimeler, konu ve set.` },
          trigger: { type: W, weekday: d + 1, ...hm(p.time), channelId },
        });
      if (once(`kelime ${p.vocabTime}`))
        await Notifications.scheduleNotificationAsync({
          content: { title: "Kelime tekrarı", body: "10 dakikalık kelime tekrarı." },
          trigger: { type: Notifications.SchedulableTriggerInputTypes.DAILY, ...hm(p.vocabTime), channelId },
        });
      if (once(`defter ${p.defterDay} ${p.defterTime}`))
        await Notifications.scheduleNotificationAsync({
          content: { title: "Haftalık defter", body: "Çalışma defterin hazır: Defter › Çalışma defteri." },
          trigger: { type: W, weekday: +p.defterDay + 1, ...hm(p.defterTime), channelId },
        });
    }
    return true;
  } catch {
    return false;
  }
}
