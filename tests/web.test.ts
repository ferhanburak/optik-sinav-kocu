/**
 * @jest-environment node
 */
// Web sürümü (web/optik.html) testleri: sayfa güncel mi, betik çalışıyor mu,
// içerik mobil uygulamayla aynı mı. Sayfa küçük bir sahte DOM ile vm içinde çalıştırılır.
import * as fs from "fs";
import * as path from "path";
import * as vm from "vm";
import { BANK_ALL, LESSONS } from "../src/content";
import { CURRICULUM } from "../src/data/catalog";
import { POCKET } from "../src/data/pocket";

const root = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(root, "web", "optik.html"), "utf8");
const script = html.match(/<script>([\s\S]*?)<\/script>/)![1];

// Sayfayı çalıştırır; açılış çağrılarını (yönlendirme, hatırlatıcı, bulut) atlar
function loadPage(store: Record<string, string> = {}): any {
  const el: any = new Proxy(function () {}, { get: (_t, k) => (k === "value" ? "" : el), apply: () => el, set: () => true });
  const noop = () => 0;
  const ctx: any = {
    console, Date, Math, JSON, Promise, URL,
    setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop,
    document: el, window: el, navigator: {}, location: { hash: "" },
    localStorage: { getItem: (k: string) => (k in store ? store[k] : null), setItem: (k: string, v: string) => { store[k] = String(v); }, removeItem: (k: string) => { delete store[k]; } },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
  vm.createContext(ctx);
  vm.runInContext(script.replace("route();checkReminders();initCloud();", "") + "\n;globalThis.__=()=>({S,P,CURRICULUM,LESSONS,BANK_ALL,POCKET,defaultState,normalize,activeTopic,lessonHTML,defterHTML,addDays,today,setExam,bankSection,mockLayout,EXAM:()=>EXAM,LK:()=>LK});", ctx);
  return ctx;
}

test("sayfa UTF-8 olarak işaretli", () => {
  expect(html.startsWith('<meta charset="utf-8">')).toBe(true);
});

test("gömülü içerik güncel (npm run build:web çalıştırılmış)", () => {
  const build = fs.readFileSync(path.join(root, "web", "build.js"), "utf8");
  const files: string[] = JSON.parse(build.match(/const files = (\[[^\]]*\])/)![1]);
  const toScript = (s: string) =>
    s.replace(/^import .*\r?\n/gm, "").replace(/^export interface \w+ \{[\s\S]*?^\}\r?\n/gm, "").replace(/^export const (\w+)(?::[^=]+)? = /gm, "const $1=");
  const want = files.map((f) => toScript(fs.readFileSync(path.join(root, "src", "content", f), "utf8"))).join("\n");
  const got = html.match(/\/\*CONTENT-START\*\/\n([\s\S]*?)\n\/\*CONTENT-END\*\//)![1];
  expect(got === want).toBe(true);
});

test("betik sözdizimi geçerli", () => {
  expect(() => new vm.Script(script)).not.toThrow();
});

describe("çalışan sayfa", () => {
  const W = loadPage().__();

  test("konular, anlatımlar, soru bankası ve cep kartı mobille aynı", () => {
    expect(W.CURRICULUM.map((c: any) => c.id)).toEqual(CURRICULUM.map((c) => c.id));
    expect(Object.keys(W.LESSONS).sort()).toEqual(Object.keys(LESSONS).sort());
    expect(W.BANK_ALL.length).toBe(BANK_ALL.length);
    expect(W.POCKET.length).toBe(POCKET.length);
  });

  test("yeni kayıtta aktif konu 'Fiil var mı?'; eski kayıtta tek aktif konu korunur", () => {
    W.S.topics = W.defaultState().topics;
    expect(W.activeTopic().id).toBe("tf");
    const old = W.normalize({ v: 2, topics: [{ id: "t0", status: "tamam" }, { id: "t1", status: "tamam" }, { id: "t2", status: "aktif" }] });
    expect(old.topics.filter((t: any) => t.status === "aktif").map((t: any) => t.id)).toEqual(["t2"]);
    expect(old.topics.find((t: any) => t.id === "tf").status).toBe("bekliyor");
  });

  test("hızlı tatbikat: oturumda cevaplar gizli, notlarda açık", () => {
    const part = W.LESSONS.tf.parts.findIndex((p: any) => p.tatbikat);
    for (const k in W.P) delete W.P[k];
    const step = W.lessonHTML(W.LESSONS.tf, ["eh"], "step", part);
    expect(step).toContain('data-act="tatac"');
    W.P.tat = { [part]: true };
    expect(W.lessonHTML(W.LESSONS.tf, ["eh"], "step", part)).not.toContain('data-act="tatac"');
    const all = W.lessonHTML(W.LESSONS.tf, ["eh"], "all", 0);
    expect(all).toContain("Hızlı tatbikat");
    expect(all).not.toContain('data-act="tatac"');
  });

  test("çalışma defteri bütün bölümleriyle üretilir", () => {
    W.S.sessions.push({ id: "a", date: W.addDays(W.today(), -8), kind: "oturum", topic: "tf", n: 10, c: 6, cf: 8, p: 60, pf: 80, spq: 70, dur: 20 });
    const q = W.BANK_ALL.find((x: any) => x.fam === "eh" && !x.g);
    W.S.mistakes.push({ id: "m", t: Date.now(), fam: "eh", sec: q.sec, p: "", q: q.q, o: q.o, a: q.a, ua: (q.a + 1) % 5, x: q.x, tip: q.tip, lab: q.lab, un: 0, diag: "" });
    const h: string = W.defterHTML();
    const secs = [...h.matchAll(/<div class="sec"><span class="no">\d+<\/span><div><h2>([^<]*)<\/h2>/g)].map((m) => m[1]);
    expect(secs).toEqual(["Nerede duruyorsun?", "Altın kural: “Fiil var mı?”", "Hata analizi", "Hata tekrar testi", "Kelime listesi", "Cep kartı", "Cevap anahtarı"]);
    expect(h).toContain("Hızlı tatbikat (cevaplar yanında)");
    expect(h).toContain('<span class="hno">H1</span>');
  });
});

describe("YÖKDİL (web)", () => {
  const inField = ["okuma", "cloze", "tamamlama", "ceviri", "paragraf", "bozan"];

  test("soru alanları mobille aynı", () => {
    const W = loadPage().__();
    const mob = new Map(BANK_ALL.map((x) => [x.bid, x.fld || null]));
    expect(W.BANK_ALL.filter((x: any) => mob.get(x.bid) !== x.fld).map((x: any) => x.bid)).toEqual([]);
  });

  test("sınav değişince konu listesi, deneme düzeni ve kayıt ayrı; YDS verisi korunur", async () => {
    const store: Record<string, string> = {};
    const ctx = loadPage(store);
    let W = ctx.__();
    W.S.mocks.push({ id: "yds-deneme", date: W.today(), label: "Mini deneme", n: 20, c: 15, score: 75 });
    await W.setExam("yokdil", "saglik");
    W = ctx.__();
    expect(W.EXAM()).toBe("yokdil");
    expect(W.LK()).toBe("optik-yokdil-v2");
    expect(W.S.profile.alan).toBe("saglik");
    expect(W.S.mocks).toEqual([]);
    expect(W.CURRICULUM.map((c: any) => c.id)).not.toContain("t19");
    expect(W.CURRICULUM).toHaveLength(CURRICULUM.length - 2);
    expect(W.mockLayout("full").reduce((a: number, [, n]: [string, number]) => a + n, 0)).toBe(80);
    expect(W.mockLayout("full").map(([s]: [string, number]) => s)).not.toContain("diyalog");
    await W.setExam("yds", null);
    W = ctx.__();
    expect(W.S.mocks.map((m: any) => m.id)).toEqual(["yds-deneme"]);
    expect(JSON.parse(store["optik-yokdil-v2"]).profile.alan).toBe("saglik");
  });

  test.each(["fen", "saglik", "sosyal"])("%s: art arda üç tam deneme o alandan ve tekrarsız", async (f) => {
    const ctx = loadPage();
    await ctx.__().setExam("yokdil", f);
    const W = ctx.__();
    const old = new Set<string>();
    for (let j = 0; j < 3; j++) {
      const used = new Set<string>();
      const qs: any[] = [];
      for (const [s, n] of W.mockLayout("full")) {
        const got = W.bankSection(s, n, used);
        expect([j + 1, s, got && got.length]).toEqual([j + 1, s, n]);
        qs.push(...got);
      }
      expect(qs.filter((x) => inField.includes(x.sec) && x.fld !== f).map((x) => `${j + 1}. deneme ${x.sec}`)).toEqual([]);
      expect(qs.filter((x) => old.has(x.bid)).map((x) => `${j + 1}. deneme ${x.sec}`)).toEqual([]);
      qs.forEach((x) => { old.add(x.bid); W.S.seen[x.bid] = `2026-01-0${j + 1}`; });
    }
  });
});
