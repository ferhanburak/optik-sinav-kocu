// OPT-MOB-014 mergeStates ayrıntıları
import { defaultState } from "../src/lib/store";
import { mergeStates, nextUpd } from "../src/lib/sync";
import type { Attempt } from "../src/types";

const att = (t: number, fam = "eh"): Attempt => ({ t, fam, sec: "gramer", ok: 1, fin: 1, u: 0, s: 10, src: "o", rep: 0, lab: "" });

describe("OPT-MOB-014 mergeStates", () => {
  test("aynı durumu kendisiyle birleştirmek veriyi çoğaltmaz (idempotent)", () => {
    const A = defaultState(); A.upd = 5; A.attempts.push(att(1)); A.skips.push("2026-01-01");
    const M = mergeStates(A, JSON.parse(JSON.stringify(A)));
    expect(M.attempts).toHaveLength(1);
    expect(M.skips).toEqual(["2026-01-01"]);
  });
  test("upd eşitse yerel taraf yeni sayılır", () => {
    const A = defaultState(), B = defaultState();
    A.upd = B.upd = 7; A.profile.target = 61; B.profile.target = 99;
    expect(mergeStates(A, B).profile.target).toBe(61);
  });
  test("upd'si olmayan taraf en eski sayılır", () => {
    const A = defaultState(), B = defaultState();
    B.upd = 1; A.profile.target = 61; B.profile.target = 99;
    expect(mergeStates(A, B).profile.target).toBe(99);
  });
  test("onboarded ve tanima iki taraftan biri doğruysa doğru kalır", () => {
    const A = defaultState(), B = defaultState();
    A.upd = 100; B.upd = 1; B.onboarded = true; B.tanima = true;
    const M = mergeStates(A, B);
    expect(M.onboarded && M.tanima).toBe(true);
  });
  test("silinenler listesi birleşir ve son 200 ile sınırlanır", () => {
    const A = defaultState(), B = defaultState();
    A.gone = Array.from({ length: 150 }, (_, i) => `a${i}`);
    B.gone = Array.from({ length: 150 }, (_, i) => `b${i}`);
    const M = mergeStates(A, B);
    expect(M.gone).toHaveLength(200);
    expect(M.gone!.at(-1)).toBe("b149");
  });
  test("silinmiş yapılacak, diğer taraf onu hâlâ tutsa bile geri gelmez", () => {
    const A = defaultState(), B = defaultState();
    A.gone = ["x"]; B.todos.push({ id: "x", t: "t", done: false });
    expect(mergeStates(A, B).todos).toHaveLength(0);
  });
  test("aile durumunda soru sayısı eşitse yeni taraf kazanır", () => {
    const A = defaultState(), B = defaultState();
    A.upd = 2; B.upd = 1;
    const f = (note: string) => ({ light: "red", wrong: 1, streak: 0, ok: 0, n: 3, last: 0, due: null, note }) as any;
    A.fams.eh = f("A"); B.fams.eh = f("B");
    expect(mergeStates(A, B).fams.eh.note).toBe("A");
  });
  test("kelime kartı tekrar sayıları eşitse yeni taraf kazanır", () => {
    const A = defaultState(), B = defaultState();
    A.upd = 1; B.upd = 2;
    const v = (m: string) => ({ id: "v", w: "w", m, ex: "", prep: false, day: "", box: 0, due: "", ok: 1, bad: 1 });
    A.vocab.push(v("A")); B.vocab.push(v("B"));
    expect(mergeStates(A, B).vocab[0].m).toBe("B");
  });
  test("topicLog'da daha çok deneme yapılan taraf kazanır", () => {
    const A = defaultState(), B = defaultState();
    A.upd = 9; B.upd = 1;
    A.topicLog.t1 = { n: 1, last: 50, best: 50, date: "d" };
    B.topicLog.t1 = { n: 3, last: 80, best: 80, date: "d" };
    expect(mergeStates(A, B).topicLog.t1.n).toBe(3);
  });
  test("dayMode aynı günde iki cihazın seçimini birleştirir", () => {
    const A = defaultState(), B = defaultState();
    A.dayMode.d = { i: "hafif" }; B.dayMode.d = { t: "tekrar" };
    const M = mergeStates(A, B);
    expect(M.dayMode.d).toEqual({ i: "hafif", t: "tekrar" });
  });
  test("seen için en yeni tarih kalır", () => {
    const A = defaultState(), B = defaultState();
    A.seen.q = "2026-02-01"; B.seen.q = "2026-01-01";
    expect(mergeStates(A, B).seen.q).toBe("2026-02-01");
  });
  test("girdi nesneleri değiştirilmez", () => {
    const A = defaultState(), B = defaultState();
    A.attempts.push(att(2)); B.attempts.push(att(1));
    mergeStates(A, B);
    expect(A.attempts).toHaveLength(1);
    expect(B.attempts).toHaveLength(1);
  });
  test("saati geri cihazda eşitlemeden sonraki değişiklik kazanır (saat kayması)", () => {
    const ILERI = 1_000_000, GERI = ILERI - 3_600_000; // B'nin saati bir saat ileride
    const A = defaultState(), B = defaultState();
    A.upd = nextUpd(A.upd, GERI); A.profile.target = 60;
    B.upd = nextUpd(B.upd, ILERI); B.profile.target = 80;
    // A, B'nin kaydıyla eşitlenir; B ileride olduğu için onun değeri gelir
    const A2 = mergeStates(A, B);
    expect(A2.profile.target).toBe(80);
    // Gerçek zamanda daha sonra A'da değişiklik yapılır; A'nın saati hâlâ geride
    A2.profile.target = 65; A2.upd = nextUpd(A2.upd, GERI + 60_000);
    expect(A2.upd).toBeGreaterThan(B.upd!);
    // Bulutta B'nin kaydı dururken A'nın değişikliği iki yönde de kazanır
    expect(mergeStates(A2, B).profile.target).toBe(65);
    expect(mergeStates(B, A2).profile.target).toBe(65);
  });
  test("nextUpd saat ilerideyse saati, gerideyse önceki damga + 1'i verir", () => {
    expect(nextUpd(10, 500)).toBe(500);
    expect(nextUpd(900, 500)).toBe(901);
    expect(nextUpd(undefined, 500)).toBe(500);
  });
});
