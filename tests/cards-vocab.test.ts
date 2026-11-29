// OPT-MOB-017 soru kartı akışı, OPT-MOB-018 kelime listesi
import { famUpdate, cardPick, newCardState, fam, importVocab, addVocab, vocabAnswer, dueFams, saveDiag } from "../src/lib/engine";
import { addDays, today } from "../src/lib/dates";
import { S, defaultState, replaceState } from "../src/lib/store";

beforeEach(() => { jest.useFakeTimers(); replaceState(defaultState()); });
afterEach(() => { jest.clearAllTimers(); jest.useRealTimers(); });

const Q = (a = 2): any => ({ id: "x", bid: "b1", fam: "eh", sec: "gramer", p: "", q: "?", o: ["a", "b", "c", "d", "e"], a, lab: "E", hint: "", x: "", d: [] });

describe("OPT-MOB-017 famUpdate ve cardPick", () => {
  test("bilinmeyen aile null döner ve durum yazmaz", () => {
    expect(famUpdate("yok", true, false)).toBeNull();
    expect(S.fams.yok).toBeUndefined();
  });
  test("ilk doğru → sarı, yoklama 2 gün sonra", () => {
    famUpdate("eh", true, false);
    expect(S.fams.eh.light).toBe("yellow");
    expect(S.fams.eh.due).toBe(addDays(today(), 2));
  });
  test("yanlış → kırmızı, yoklama yarın; yeşilin yoklaması 7 gün", () => {
    famUpdate("eh", false, false);
    expect(S.fams.eh.light).toBe("red"); expect(S.fams.eh.due).toBe(addDays(today(), 1));
    famUpdate("eh", true, false); famUpdate("eh", true, false);
    expect(S.fams.eh.light).toBe("green"); expect(S.fams.eh.due).toBe(addDays(today(), 7));
  });
  test("emin değilim + doğru seri sayılmaz, kırmızıyı sarıya çevirmez", () => {
    famUpdate("eh", false, false);
    famUpdate("eh", true, true);
    expect(S.fams.eh.light).toBe("red");
    expect(S.fams.eh.streak).toBe(0);
  });
  test("fam() kayıtsız aile için 'none' döner", () => { expect(fam("eh").light).toBe("none"); expect(fam("eh").n).toBe(0); });
  test("dueFams yalnızca vadesi gelmiş ve ışığı olan aileleri verir", () => {
    famUpdate("eh", false, false);
    expect(dueFams()).toEqual([]);
    S.fams.eh.due = addDays(today(), -1);
    expect(dueFams()).toEqual(["eh"]);
  });
  test("ilk seçimde doğru: kart biter, hata kaydı yok, soru görüldü işaretlenir", () => {
    const st = newCardState(); const q = Q();
    expect(cardPick(q, st, 2, "set")).toBe(true);
    expect(st.stage).toBe("done");
    expect(S.mistakes).toHaveLength(0);
    expect(S.attempts).toHaveLength(1);
    expect(S.attempts[0].ok).toBe(1);
    expect(S.seen.b1).toBe(today());
  });
  test("ilk seçim yanlış: ikinci deneme hakkı, sonra hata defterine yazılır", () => {
    const st = newCardState("S5"); const q = Q();
    cardPick(q, st, 0, "set");
    expect(st.stage).toBe("retry");
    expect(S.attempts).toHaveLength(0);
    cardPick(q, st, 2, "set");
    expect(st.stage).toBe("done");
    expect(S.attempts[0].ok).toBe(0);
    expect(S.attempts[0].fin).toBe(1);
    expect(S.mistakes).toHaveLength(1);
    expect(S.mistakes[0].ua).toBe(0);
    expect(S.mistakes[0].ref).toBe("S5");
    expect(S.fams.eh.light).toBe("red");
  });
  test("ikinci denemede aynı şıkkı tekrar seçmek yok sayılır", () => {
    const st = newCardState(); const q = Q();
    cardPick(q, st, 0, "set");
    expect(cardPick(q, st, 0, "set")).toBe(false);
    expect(st.stage).toBe("retry");
  });
  test("tamamlanmış karta tıklamak bir şey yapmaz", () => {
    const st = newCardState(); const q = Q();
    cardPick(q, st, 2, "set");
    expect(cardPick(q, st, 1, "set")).toBe(false);
    expect(S.attempts).toHaveLength(1);
  });
  test("doğru ama emin değilim: hata defterine 'un' ile yazılır", () => {
    const st = newCardState(); st.un = true;
    cardPick(Q(), st, 2, "set");
    expect(S.mistakes).toHaveLength(1);
    expect(S.mistakes[0].un).toBe(1);
  });
  test("saveDiag teşhis notlarını birleştirir, kayıt yoksa dokunmaz", () => {
    const st = newCardState();
    saveDiag(st);
    cardPick(Q(), st, 0, "set"); cardPick(Q(), st, 1, "set");
    st.diag = ["acele"]; st.diagTxt = "  fiili görmedim ";
    saveDiag(st);
    expect(S.mistakes[0].diag).toBe("acele · fiili görmedim");
  });
});

describe("OPT-MOB-018 kelime listesi", () => {
  test("importVocab: 'kelime - anlam' ve 🔹 edat satırlarını alır, bozuk satırı atlar", () => {
    const n = importVocab("mitigate - hafifletmek\n🔹 abide by - uymak - We abide by the rules.\nbozuk satır\n\n");
    expect(n).toBe(2);
    expect(S.vocab.map((v) => v.w)).toEqual(["mitigate", "abide by"]);
    expect(S.vocab[1].prep).toBe(true);
    expect(S.vocab[1].ex).toBe("We abide by the rules.");
  });
  test("importVocab: tekrar eden kelime (büyük/küçük harf farkı dahil) eklenmez", () => {
    importVocab("Mitigate - hafifletmek");
    expect(importVocab("mitigate - azaltmak\nMITIGATE - x")).toBe(0);
    expect(S.vocab).toHaveLength(1);
  });
  test("importVocab: tab ile ayrılmış satırı da okur; kelimede ara tire bölmez", () => {
    expect(importVocab("well-known\tünlü")).toBe(1);
    expect(S.vocab[0].w).toBe("well-known");
  });
  test("importVocab: yeni kart kutu 0, yarın vadeli", () => {
    importVocab("a1 - b");
    expect(S.vocab[0]).toMatchObject({ box: 0, ok: 0, bad: 0, due: addDays(today(), 1) });
  });
  test("addVocab mevcut kelimeyi yinelemez", () => {
    importVocab("x - y");
    addVocab([{ ...S.vocab[0], id: "other" }, { ...S.vocab[0], id: "n", w: "new" }]);
    expect(S.vocab.map((v) => v.w)).toEqual(["x", "new"]);
  });
  test("vocabAnswer: doğru kutuyu ilerletir (en çok 4), yanlış 0'a atar", () => {
    importVocab("x - y");
    const id = S.vocab[0].id;
    const days = [1, 3, 7, 14, 14];
    for (let i = 0; i < 5; i++) { vocabAnswer(id, true); expect(S.vocab[0].due).toBe(addDays(today(), days[i])); }
    expect(S.vocab[0].box).toBe(4);
    vocabAnswer(id, false);
    expect(S.vocab[0]).toMatchObject({ box: 0, bad: 1, due: addDays(today(), 1) });
  });
  test("vocabAnswer: bilinmeyen kimlikte hata vermez", () => { expect(() => vocabAnswer("yok", true)).not.toThrow(); });
});
