// Yerleşik içerik: konu anlatımları ve soru bankası
import type { BankQ, Field, Lesson } from "../types";
import { BANK1 } from "./bank1";
import { BANK2 } from "./bank2";
import { SETS1 } from "./sets1";
import { SETS2 } from "./sets2";
import { SETS3 } from "./sets3";
import { SETS4 } from "./sets4";
import { SETS5 } from "./sets5";
import { SETS6 } from "./sets6";
import { SETS7 } from "./sets7";
import { SETS8 } from "./sets8";
import { SETS9 } from "./sets9";
import { SETS10 } from "./sets10";
import { SETS11 } from "./sets11";
import { SETS12 } from "./sets12";
import { SETS13 } from "./sets13";
import { SETS14 } from "./sets14";
import { SETS15 } from "./sets15";
import { SETS16 } from "./sets16";
import { SETS17 } from "./sets17";
import { FIELD_OF } from "./fields";
import { LESSONS1 } from "./lessons1";
import { LESSONS2 } from "./lessons2";
import "./lessons3"; // LESSONS2'ye ikinci partları ekler
import { LESSONS4 } from "./lessons4";

export const LESSONS: Record<string, Lesson> = { ...LESSONS1, ...LESSONS2, ...LESSONS4 };

export const qhash = (s: string) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) | 0;
  return "b" + (h >>> 0).toString(36);
};

export const BANK_ALL: BankQ[] = (() => {
  const all = [...BANK1, ...BANK2, ...SETS1, ...SETS2, ...SETS3, ...SETS4, ...SETS5, ...SETS6, ...SETS7, ...SETS8, ...SETS9, ...SETS10, ...SETS11, ...SETS12, ...SETS13, ...SETS14, ...SETS15, ...SETS16, ...SETS17];
  const gp: Record<number, string> = {};
  const gf: Record<number, Field> = {};
  all.forEach((x) => {
    if (x.g && x.p) gp[x.g] = x.p;
    if (x.g && x.fld) gf[x.g] = x.fld;
  });
  return all.map((x) => {
    const bid = qhash((x.g ? "g" + x.g : "") + x.q);
    return {
    bid,
    fam: x.f,
    sec: x.s,
    g: x.g || null,
    p: x.p || (x.g ? gp[x.g] : "") || "",
    q: x.q,
    o: x.o,
    a: x.a,
    lab: x.l || "",
    hint: x.h || "",
    x: x.x || "",
    d: x.d || [],
    tip: x.t || "",
    fld: x.fld || (x.g ? gf[x.g] || FIELD_OF["g" + x.g] : FIELD_OF[bid]),
  };
  });
})();
