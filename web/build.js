// Web sürümü: src/content altındaki soru bankasını ve konu anlatımlarını web/optik.html içine gömer.
// Kullanım: node web/build.js
const fs = require("fs");
const path = require("path");
const src = path.join(__dirname, "..", "src", "content");
const page = path.join(__dirname, "optik.html");
const files = ["bank1.ts", "bank2.ts", "sets1.ts", "sets2.ts", "sets3.ts", "sets4.ts", "sets5.ts", "sets6.ts", "sets7.ts", "sets8.ts", "sets9.ts", "sets10.ts", "sets11.ts", "sets12.ts", "sets13.ts", "sets14.ts", "sets15.ts", "sets16.ts", "sets17.ts", "fields.ts", "lessons1.ts", "lessons2.ts", "lessons3.ts", "lessons4.ts", "../data/pocket.ts"];
// TypeScript modülünü düz betiğe çevirir: import satırlarını, arayüzleri ve tip açıklamalarını atar
const toScript = (s) => s.replace(/^import .*\r?\n/gm, "").replace(/^export interface \w+ \{[\s\S]*?^\}\r?\n/gm, "").replace(/^export const (\w+)(?::[^=]+)? = /gm, "const $1=");
const content = files.map((f) => toScript(fs.readFileSync(path.join(src, f), "utf8"))).join("\n");
const html = fs.readFileSync(page, "utf8");
if (!/\/\*CONTENT-START\*\/[\s\S]*?\/\*CONTENT-END\*\//.test(html)) throw new Error("İçerik işaretleri bulunamadı");
fs.writeFileSync(page, html.replace(/\/\*CONTENT-START\*\/[\s\S]*?\/\*CONTENT-END\*\//, () => "/*CONTENT-START*/\n" + content + "\n/*CONTENT-END*/"));
console.log("İçerik gömüldü:", files.join(", "), "·", content.length, "karakter");
