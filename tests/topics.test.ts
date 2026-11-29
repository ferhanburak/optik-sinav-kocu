// OPT-MOB-019 konu ilerlemesi, OPT-MOB-021 seri ve telafi günü
import { CURRICULUM } from "../src/data/catalog";
import { addDays, today, dow } from "../src/lib/dates";
import * as E from "../src/lib/engine";
import * as PL from "../src/lib/plan";
import { S, defaultState, replaceState } from "../src/lib/store";

beforeEach(() => { jest.useFakeTimers(); replaceState(defaultState()); });
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });
const T = (id: string) => CURRICULUM.find((c) => c.id === id)!;
const act = () => S.topics.filter((t) => t.status === "aktif").map((t) => t.id);
const sess = (date: string): any => ({ id: date + Math.random(), date, kind: "oturum", n: 10, c: 8, cf: 8, p: 80, pf: 80, spq: 60, dur: 30 });

describe("OPT-MOB-019 konu ilerlemesi", () => {
  test("advanceTopic: aktif konuyu bitirir, sıradakini açar, atlananı geçer", () => {
    const first = act()[0];
    const i = S.topics.findIndex((t) => t.id === first);
    S.topics[i + 1].status = "tamam";
    const n = E.advanceTopic();
    expect(S.topics[i].status).toBe("tamam");
    expect(n!.id).toBe(S.topics[i + 2].id);
    expect(act()).toEqual([S.topics[i + 2].id]);
  });
  test("advanceTopic: aktif konu yoksa null", () => {
    S.topics.forEach((t) => (t.status = "tamam"));
    expect(E.advanceTopic()).toBeNull();
  });
  test("advanceTopic: son konuda null döner ve aktif konu kalmaz", () => {
    S.topics.forEach((t) => (t.status = "tamam"));
    S.topics.at(-1)!.status = "aktif";
    expect(E.advanceTopic()).toBeNull();
    expect(act()).toEqual([]);
  });
  test("jumpTopic: öncekileri tamam, sonrakileri bekliyor yapar", () => {
    const id = CURRICULUM[4].id;
    E.jumpTopic(id);
    expect(act()).toEqual([id]);
    expect(S.topics[1].status).toBe("tamam"); // eski aktif konu hedefin gerisinde → tamam
  });
  test("jumpTopic: bilinmeyen kimlikte durumu değiştirmez", () => {
    const before = JSON.stringify(S.topics);
    E.jumpTopic("yok");
    expect(JSON.stringify(S.topics)).toBe(before);
  });
  test("applyTopicResult: 4'ten az soruda karar verilmez", () => {
    expect(PL.applyTopicResult(T("tf"), 3, 3).outcome).toBe("none");
    expect(S.topicLog.tf).toBeUndefined();
  });
  test("applyTopicResult: tam %70 geçer ve sıradaki konuyu açar", () => {
    const r = PL.applyTopicResult(T(act()[0]), 7, 10);
    expect(r).toMatchObject({ outcome: "pass", p: 70 });
    expect(r.next).not.toBeNull();
  });
  test("applyTopicResult: %69 ilk denemede 'gap' (uyarlanan plan), sıralı planda 'retry'", () => {
    expect(PL.applyTopicResult(T(act()[0]), 69, 100).outcome).toBe("gap");
    replaceState(defaultState()); S.profile.model = "sirali";
    expect(PL.applyTopicResult(T(act()[0]), 69, 100).outcome).toBe("retry");
  });
  test("applyTopicResult: %49 'retry', %50 sınırı 'gap'", () => {
    expect(PL.applyTopicResult(T(act()[0]), 49, 100).outcome).toBe("retry");
    replaceState(defaultState());
    expect(PL.applyTopicResult(T(act()[0]), 50, 100).outcome).toBe("gap");
  });
  test("applyTopicResult: ikinci başarısız denemede 'weakpass', ilerler, aile yoklaması bugüne çekilir", () => {
    const t = T("t3");
    S.fams.eh = { light: "yellow", wrong: 0, streak: 1, ok: 1, n: 1, last: 0, due: addDays(today(), 5), note: "" } as any;
    PL.applyTopicResult(t, 4, 10);
    const r = PL.applyTopicResult(t, 4, 10);
    expect(r.outcome).toBe("weakpass");
    expect(S.topicLog.t3.weak).toBe(true);
    expect(S.fams.eh.due).toBe(today());
  });
  test("applyTopicResult: en iyi sonuç korunur", () => {
    const t = T("t3");
    PL.applyTopicResult(t, 6, 10); PL.applyTopicResult(t, 3, 10);
    expect(S.topicLog.t3).toMatchObject({ n: 2, last: 30, best: 60 });
  });
  test("skipTopic: aktif konu atlanamaz; bekleyen atlanır ve geri alınır", () => {
    const a = act()[0]; PL.skipTopic(a, true);
    expect(S.topics.find((t) => t.id === a)!.status).toBe("aktif");
    const w = S.topics.find((t) => t.status === "bekliyor")!.id;
    PL.skipTopic(w, true);
    expect(S.topics.find((t) => t.id === w)!.status).toBe("tamam");
    expect(S.topicLog[w].skipped).toBe(true);
    PL.skipTopic(w, false);
    expect(S.topics.find((t) => t.id === w)!.status).toBe("bekliyor");
  });
  test("skipTopic: testle geçilmiş (atlanmamış) konu 'geri al' ile bekliyora dönmez", () => {
    const w = S.topics.find((t) => t.status === "bekliyor")!;
    w.status = "tamam";
    PL.skipTopic(w.id, false);
    expect(w.status).toBe("tamam");
  });
});

describe("OPT-MOB-021 streakDays, isTelafi, placementApply", () => {
  test("seri: bugün oturum yoksa dünden sayar", () => {
    S.sessions.push(sess(addDays(today(), -1)), sess(addDays(today(), -2)));
    expect(E.streakDays()).toBe(2);
  });
  test("seri: bugün de varsa bugünden sayar; boşluk seriyi keser", () => {
    S.sessions.push(sess(today()), sess(addDays(today(), -1)), sess(addDays(today(), -3)));
    expect(E.streakDays()).toBe(2);
  });
  test("seri: oturum yoksa 0; dünden önce biten seri 0", () => {
    expect(E.streakDays()).toBe(0);
    S.sessions.push(sess(addDays(today(), -2)));
    expect(E.streakDays()).toBe(0);
  });
  test("telafi: onboarding bitmemişse false", () => { expect(E.isTelafi()).toBe(false); });
  test("telafi: dün çalışma günüydü ve atlandıysa true", () => {
    S.onboarded = true;
    const y = addDays(today(), -1);
    S.profile.days = [dow(y)];
    S.skips.push(y);
    expect(E.isTelafi()).toBe(true);
  });
  test("telafi: dün çalışma günü değilse false", () => {
    S.onboarded = true;
    const y = addDays(today(), -1);
    S.profile.days = [0, 1, 2, 3, 4, 5, 6].filter((d) => d !== dow(y));
    S.skips.push(y);
    expect(E.isTelafi()).toBe(false);
  });
  test("telafi: dün oturum yapıldıysa false, daha eski oturum varken yapılmadıysa true", () => {
    S.onboarded = true;
    const y = addDays(today(), -1);
    S.profile.days = [dow(y)];
    S.sessions.push(sess(addDays(today(), -5)));
    expect(E.isTelafi()).toBe(true);
    S.sessions.push(sess(y));
    expect(E.isTelafi()).toBe(false);
  });
  test("placementApply: doğruları sayar, onboarding'i bitirir, ilk konuyu tamamlar", () => {
    const qs: any[] = [{ a: 1 }, { a: 2 }, { a: 3 }];
    const cards: any = { 0: { first: 1, second: null }, 1: { first: 0, second: 2 }, 2: { first: 0, second: 0 } };
    const r = E.placementApply(qs, cards, Date.now() - 60000);
    expect(r).toEqual({ n: 3, c: 1 });
    const s = S.sessions.at(-1)!;
    expect(s).toMatchObject({ kind: "seviye", n: 3, c: 1, cf: 2, p: 33 });
    expect(S.onboarded).toBe(true);
    expect(S.topics[0].status).toBe("tamam");
    expect(act()).toHaveLength(1);
  });
});
