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
function loadPage(): any {
  const el: any = new Proxy(function () {}, { get: (_t, k) => (k === "value" ? "" : el), apply: () => el, set: () => true });
  const noop = () => 0;
  const ctx: any = {
    console, Date, Math, JSON, Promise, URL,
    setTimeout: noop, clearTimeout: noop, setInterval: noop, clearInterval: noop,
    document: el, window: el, navigator: {}, location: { hash: "" },
    localStorage: { getItem: () => null, setItem() {}, removeItem() {} },
    addEventListener() {}, matchMedia: () => ({ matches: false, addEventListener() {} }),
  };
  vm.createContext(ctx);
  vm.runInContext(script.replace("route();checkReminders();initCloud();", "") + "\n;globalThis.__=()=>({S,P,CURRICULUM,LESSONS,BANK_ALL,POCKET,defaultState,normalize,activeTopic,lessonHTML,defterHTML,addDays,today});", ctx);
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
