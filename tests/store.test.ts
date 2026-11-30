// OPT-MOB-015 uygulama durumu
import AsyncStorage from "@react-native-async-storage/async-storage";
import { CURRICULUM } from "../src/data/catalog";
import { addDays, today } from "../src/lib/dates";
import * as store from "../src/lib/store";

describe("OPT-MOB-015 store", () => {
  beforeEach(() => { jest.useFakeTimers(); store.replaceState(store.defaultState()); });
  afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

  test("defaultState: ikinci konu aktif, diğerleri bekliyor", () => {
    const d = store.defaultState();
    expect(d.topics).toHaveLength(CURRICULUM.length);
    expect(d.topics.filter((t) => t.status === "aktif").map((t) => t.id)).toEqual([CURRICULUM[1].id]);
    expect(d.onboarded).toBe(false);
  });
  test("defaultProfile: sınav 60 gün sonra", () => {
    expect(store.defaultProfile().examDate).toBe(addDays(today(), 60));
  });
  test("normalize: null, başka sürüm ve çöp girdi varsayılana döner", () => {
    for (const bad of [null, undefined, 5, "x", { v: 1 }, {}]) expect(store.normalize(bad).v).toBe(2);
    expect(store.normalize({ v: 1, onboarded: true }).onboarded).toBe(false);
  });
  test("normalize: dizi alanları bozuksa boş diziye çevirir", () => {
    const n = store.normalize({ v: 2, attempts: "x", mistakes: null, skips: 3 });
    expect(n.attempts).toEqual([]); expect(n.mistakes).toEqual([]); expect(n.skips).toEqual([]);
  });
  test("normalize: nesne alanları bozuksa boş nesneye çevirir", () => {
    const n = store.normalize({ v: 2, fams: null, seen: 4 });
    expect(n.fams).toEqual({}); expect(n.seen).toEqual({});
  });
  test("normalize: eksik profil alanları varsayılanla doldurulur", () => {
    const n = store.normalize({ v: 2, profile: { target: 80 } });
    expect(n.profile.target).toBe(80);
    expect(n.profile.dailyMin).toBe(75);
  });
  test("normalize: konu listesi eksikse mevcut durumları koruyarak tamamlar", () => {
    const n = store.normalize({ v: 2, topics: [{ id: CURRICULUM[0].id, status: "tamam" }] });
    expect(n.topics).toHaveLength(CURRICULUM.length);
    expect(n.topics[0].status).toBe("tamam");
  });
  test("normalize: aktif konu yoksa sıradaki bekleyen aktif olur", () => {
    const topics = CURRICULUM.map((c, i) => ({ id: c.id, status: i < 3 ? "tamam" : "bekliyor" }));
    const n = store.normalize({ v: 2, topics });
    expect(n.topics.find((t) => t.status === "aktif")!.id).toBe(CURRICULUM[3].id);
  });
  test("save: upd günceller, abonelere haber verir, 400 ms sonra AsyncStorage'a yazar", async () => {
    const f = jest.fn();
    const off = store.onSaved(f);
    store.S.profile.target = 77;
    store.save();
    expect(f).toHaveBeenCalledTimes(1);
    expect(store.S.upd).toBeGreaterThan(0);
    expect((await AsyncStorage.getItem("optik-yds-v2")) ?? "").not.toContain('"target":77');
    jest.advanceTimersByTime(450);
    await Promise.resolve();
    expect(await AsyncStorage.getItem("optik-yds-v2")).toContain('"target":77');
    off();
    store.save();
    expect(f).toHaveBeenCalledTimes(1);
  });
  test("save: kayıt listelerini üst sınırlara kırpar", () => {
    store.S.attempts = Array.from({ length: 1600 }, (_, i) => ({ t: i } as any));
    store.S.mistakes = Array.from({ length: 200 }, (_, i) => ({ id: `${i}` } as any));
    store.S.decisions = Array.from({ length: 70 }, (_, i) => ({ t: i } as any));
    store.save();
    expect(store.S.attempts).toHaveLength(1500);
    expect(store.S.attempts[0].t).toBe(100);
    expect(store.S.mistakes).toHaveLength(150);
    expect(store.S.decisions).toHaveLength(60);
  });
  test("save: 900'den fazla 'seen' varsa 30 günden eski olanlar silinir", () => {
    const old = addDays(today(), -40);
    for (let i = 0; i < 901; i++) store.S.seen[`q${i}`] = i === 0 ? today() : old;
    store.save();
    expect(Object.keys(store.S.seen)).toEqual(["q0"]);
  });
  test("replaceState yerel değişiklik sayılmaz (onSaved çağrılmaz)", () => {
    const f = jest.fn(); const off = store.onSaved(f);
    store.replaceState({ ...store.defaultState(), onboarded: true });
    expect(f).not.toHaveBeenCalled();
    expect(store.S.onboarded).toBe(true);
    off();
  });
  test("load: kayıtlı durumu geri yükler, bozuk JSON'da varsayılana döner", async () => {
    await AsyncStorage.setItem("optik-yds-v2", JSON.stringify({ ...store.defaultState(), onboarded: true }));
    await store.load();
    expect(store.S.onboarded).toBe(true);
    await AsyncStorage.setItem("optik-yds-v2", "{bozuk");
    await store.load();
    expect(store.S.onboarded).toBe(false);
  });
  test("resetExam açık sınavı varsayılana çeker", () => {
    store.S.onboarded = true; store.S.skips.push("2026-01-01");
    store.resetExam();
    expect(store.S.onboarded).toBe(false);
    expect(store.S.skips).toEqual([]);
  });
});
