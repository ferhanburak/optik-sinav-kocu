// OPT-MOB-022: sınav başına ayrı kayıt, sınava özel kurallar ve ortak soru bankası
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BANK_ALL, LESSONS } from "../src/content";
import { FIELD_OF } from "../src/content/fields";
import { FAMILIES } from "../src/data/catalog";
import { curriculumOf, EXAM_IDS, FIELDS, RULES } from "../src/data/exams";
import type { Field } from "../src/types";
import * as E from "../src/lib/engine";
import * as store from "../src/lib/store";

const todo = (id: string) => ({ id, t: id, done: false });
const ids = () => store.S.todos.map((t) => t.id);

beforeEach(async () => {
  jest.useFakeTimers();
  for (const id of EXAM_IDS) await AsyncStorage.setItem(`optik-${id}-v2`, "");
  store.openExam("yds");
  await store.load(); // boş depodan: yalnızca açık sınavın boş kaydı kalır
});
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

describe("OPT-MOB-022 sınav başına kayıt", () => {
  test("bir sınavdaki değişiklik diğerine geçmez", () => {
    store.S.todos.push(todo("yds")); store.save();
    store.openExam("yokdil");
    expect(ids()).toEqual([]);
    store.S.todos.push(todo("yokdil")); store.save();
    store.openExam("yds");
    expect(ids()).toEqual(["yds"]);
    expect(store.stateOf("yokdil").todos.map((t) => t.id)).toEqual(["yokdil"]);
  });

  test("yazma beklerken sınav değişse de her kayıt kendi anahtarına yazılır ve geri yüklenir", async () => {
    store.S.todos.push(todo("yds")); store.save();
    store.openExam("yokdil");
    store.S.todos.push(todo("yokdil")); store.save();
    jest.advanceTimersByTime(500);
    expect(JSON.parse((await AsyncStorage.getItem("optik-yds-v2"))!).todos[0].id).toBe("yds");
    expect(JSON.parse((await AsyncStorage.getItem("optik-yokdil-v2"))!).todos[0].id).toBe("yokdil");
    await store.load();
    expect(ids()).toEqual(["yokdil"]);
    store.openExam("yds");
    expect(ids()).toEqual(["yds"]);
  });

  test("bir sınavın kaydı bozuksa diğeri yine yüklenir", async () => {
    await AsyncStorage.setItem("optik-yokdil-v2", "{bozuk");
    await AsyncStorage.setItem("optik-yds-v2", JSON.stringify({ ...store.defaultState(), onboarded: true }));
    await store.load();
    expect(store.S.onboarded).toBe(true);
    expect(store.allStates().yokdil).toBeUndefined();
  });

  test("resetExam yalnızca verilen sınavı siler, bildirim tercihini korur", () => {
    store.S.todos.push(todo("yds"));
    store.openExam("yokdil");
    store.S.todos.push(todo("yokdil"));
    store.setRemind(false);
    store.resetExam("yds");
    expect(store.examId).toBe("yokdil");
    expect(ids()).toEqual(["yokdil"]);
    expect(store.stateOf("yds").todos).toEqual([]);
    expect(store.stateOf("yds").profile.remind).toBe(false);
  });

  test("stateOf hiç açılmamış sınav için kayıt oluşturmaz; bilinmeyen sınav açılmaz", () => {
    expect(store.stateOf("yokdil").sessions).toEqual([]);
    expect(store.allStates().yokdil).toBeUndefined();
    store.openExam("kpss");
    expect(store.examId).toBe("yds");
  });

  test("normalize buluttaki 'exams' alanını yerel kayda almaz", () => {
    expect("exams" in store.normalize({ ...store.defaultState(), exams: { yokdil: {} } })).toBe(false);
  });
});

describe("OPT-MOB-023 sınava özel kurallar", () => {
  test("her sınavın tam denemesi 80 soru", () => {
    for (const id of EXAM_IDS) expect(RULES[id].layout.reduce((t, [, n]) => t + n, 0)).toBe(80);
  });

  test("YÖKDİL konuları: diyalog ve restatement yok, sıradaki konu doğru", () => {
    expect(curriculumOf("yds").map((c) => c.id)).toEqual(expect.arrayContaining(["t19", "t20"]));
    const y = curriculumOf("yokdil").map((c) => c.id);
    expect(y).toHaveLength(curriculumOf("yds").length - 2);
    expect(y).not.toContain("t19");
    expect(y).not.toContain("t20");
    expect(y.filter((id) => LESSONS[id]).length).toBe(22);
    store.openExam("yokdil");
    expect(store.S.topics.map((t) => t.id)).toEqual(y);
    E.jumpTopic("t18");
    expect(E.advanceTopic()?.id).toBe("t21");
  });

  test("YÖKDİL denemeleri gerçek dağılımda ve eksiksiz kurulur", () => {
    store.openExam("yokdil");
    for (let i = 0; i < 20; i++) {
      const full = E.buildMock("full");
      expect(full.skipped).toEqual([]);
      const n = (s: string) => full.qs.filter((x) => x.sec === s).length;
      for (const [s, want] of RULES.yokdil.layout) expect(`${s} ${n(s)}`).toBe(`${s} ${want}`);
      expect(new Set(full.qs.map((x) => x.bid)).size).toBe(80);
      expect(full.qs.some((x) => RULES.yokdil.noSec.includes(x.sec))).toBe(false);
      // 5 okuma parçası, her birinde art arda 3 soru
      const read = full.qs.filter((x) => x.sec === "okuma");
      const runs = read.map((x) => x.p).filter((p, j, a) => p && p !== a[j - 1]);
      expect(runs).toHaveLength(5);
      expect(new Set(runs).size).toBe(5);
      for (const p of runs) expect(read.filter((x) => x.p === p)).toHaveLength(3);
      // çeviri: önce 6 İngilizce → Türkçe, sonra 6 Türkçe → İngilizce
      const tr = full.qs.filter((x) => x.sec === "ceviri").map((x) => /[çğıöşüÇĞİÖŞÜ]/.test(x.q));
      expect(tr).toEqual([...Array(6).fill(false), ...Array(6).fill(true)]);
    }
    const half = E.buildMock("half"), mini = E.buildMock("mini");
    expect([half.qs.length, half.skipped.length, mini.qs.length, mini.skipped.length]).toEqual([40, 0, 20, 0]);
  });

  // Art arda k tam deneme: her deneme öncekilerin hiçbirinden soru almaz
  const runMocks = (k: number, check?: (qs: ReturnType<typeof E.buildMock>["qs"]) => void) => {
    store.S.seen = {};
    const old = new Set<string>();
    for (let j = 0; j < k; j++) {
      const m = E.buildMock("full").qs;
      expect(m).toHaveLength(80);
      expect(m.filter((x) => old.has(x.bid!)).map((x) => `${j + 1}. deneme ${x.sec}`)).toEqual([]);
      check?.(m);
      m.forEach((x) => { old.add(x.bid!); store.S.seen[x.bid!] = `2026-01-0${j + 1}`; });
    }
  };

  test("art arda dört YDS tam denemesinde hiç ortak soru yok", () => {
    for (let i = 0; i < 10; i++) runMocks(4);
  });

  test("art arda üç YÖKDİL tam denemesinde hiç ortak soru yok", () => {
    store.openExam("yokdil");
    for (let i = 0; i < 10; i++) runMocks(3);
  });

  test("YÖKDİL'de her hata türü için 3 soruluk alıştırma var, sınavda olmayan bölüm gelmez", () => {
    store.openExam("yokdil");
    for (const f of Object.keys(FAMILIES)) {
      const d = E.drillQuestions(f);
      expect(`${f} ${d.length}`).toBe(`${f} 3`);
      expect(d.some((x) => RULES.yokdil.noSec.includes(x.sec))).toBe(false);
    }
  });

  test("YDS dağılımı değişmedi: diyalog, restatement ve 4 soruluk parçalar duruyor", () => {
    const full = E.buildMock("full");
    expect(full.qs).toHaveLength(80);
    expect(full.qs.filter((x) => x.sec === "diyalog")).toHaveLength(5);
    expect(full.qs.filter((x) => x.sec === "restatement")).toHaveLength(4);
    const read = full.qs.filter((x) => x.sec === "okuma");
    for (const p of new Set(read.map((x) => x.p))) expect(read.filter((x) => x.p === p)).toHaveLength(4);
  });

  test("bir sınavda görülen soru diğerinde de görülmüş sayılır", () => {
    const first = E.buildMock("mini").qs;
    first.forEach((x) => { store.S.seen[x.bid!] = "2026-01-01"; });
    store.openExam("yokdil");
    expect(store.S.seen).toEqual({});
    expect(store.seenOn(first[0].bid!)).toBe("2026-01-01");
    const seen = new Set(first.map((x) => x.bid));
    for (let i = 0; i < 20; i++) expect(E.buildMock("mini").qs.some((x) => seen.has(x.bid))).toBe(false);
  });
});

describe("OPT-MOB-024 YÖKDİL alanları", () => {
  const fields = Object.keys(FIELDS) as Field[];
  const inField = ["cloze", "okuma", "ceviri", "paragraf", "bozan", "tamamlama"];

  test("eski soruların alan etiketleri bankadaki sorulara karşılık geliyor", () => {
    const keys = new Set([...BANK_ALL.map((x) => x.bid), ...BANK_ALL.filter((x) => x.g).map((x) => "g" + x.g)]);
    expect(Object.keys(FIELD_OF).filter((k) => !keys.has(k))).toEqual([]);
    expect(BANK_ALL.filter((x) => x.fld && !fields.includes(x.fld))).toEqual([]);
    // parçalı sorularda grubun bütün soruları aynı alanda
    const g: Record<number, Set<string | undefined>> = {};
    BANK_ALL.filter((x) => x.g).forEach((x) => (g[x.g!] ||= new Set()).add(x.fld));
    expect(Object.entries(g).filter(([, v]) => v.size > 1).map(([k]) => k)).toEqual([]);
  });

  test.each(fields)("%s: art arda üç tam denemenin alanlı bölümleri tamamen o alandan ve tekrarsız", (f) => {
    store.openExam("yokdil");
    store.S.profile.alan = f;
    for (let i = 0; i < 10; i++) {
      store.S.seen = {};
      const old = new Set<string>();
      for (let j = 0; j < 3; j++) {
        const m = E.buildMock("full").qs;
        expect(m).toHaveLength(80);
        expect(m.filter((x) => inField.includes(x.sec) && x.fld !== f).map((x) => `${j + 1}. deneme ${x.sec}`)).toEqual([]);
        expect(m.filter((x) => old.has(x.bid!)).map((x) => `${j + 1}. deneme ${x.sec}`)).toEqual([]);
        m.forEach((x) => { old.add(x.bid!); store.S.seen[x.bid!] = `2026-01-0${j + 1}`; });
      }
    }
    store.S.profile.alan = undefined;
  });

  test("alan seçilmediyse ya da sınav YDS ise alan önceliği yok, denemeler yine eksiksiz", () => {
    store.openExam("yokdil");
    store.S.profile.alan = undefined;
    expect(E.buildMock("full").qs).toHaveLength(80);
    store.openExam("yds");
    store.S.profile.alan = "saglik"; // YDS'de alan kullanılmaz
    const seenFields = new Set<string | undefined>();
    for (let i = 0; i < 10; i++) E.buildMock("full").qs.filter((x) => x.sec === "okuma").forEach((x) => seenFields.add(x.fld));
    expect(seenFields.size).toBeGreaterThan(1);
    store.S.profile.alan = undefined;
  });
});
