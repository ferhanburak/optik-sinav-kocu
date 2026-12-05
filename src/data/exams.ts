// Sınav listesi ve sınava özel kurallar. "ready" olanlar açılır; diğerleri seçim ekranında "Yakında" olarak görünür.
import type { Field, Topic } from "../types";
import { CURRICULUM, MOCK_LAYOUT } from "./catalog";

export interface Exam {
  id: string;
  name: string;
  desc: string;
  ready: boolean;
}

export const EXAMS: Exam[] = [
  { id: "yds", name: "YDS", desc: "Yabancı Dil Sınavı · İngilizce", ready: true },
  { id: "yokdil", name: "YÖKDİL", desc: "İngilizce · fen, sağlık ya da sosyal bilimler", ready: true },
  { id: "kpss", name: "KPSS", desc: "Genel yetenek ve genel kültür", ready: false },
  { id: "ales", name: "ALES", desc: "Sayısal ve sözel", ready: false },
  { id: "tus", name: "TUS", desc: "Tıpta uzmanlık", ready: false },
  { id: "dus", name: "DUS", desc: "Diş hekimliğinde uzmanlık", ready: false },
];

export const examName = (id: string | null) => EXAMS.find((e) => e.id === id)?.name || "";

export interface ExamRules {
  /** Tam denemenin bölümleri ve soru sayıları (toplam 80) */
  layout: [string, number][];
  /** Okuma parçası başına soru */
  readPer: number;
  /** Bu sınavda sorulmayan bölümler: bankadan hiç seçilmez */
  noSec: string[];
  /** Bu sınavda gerekmeyen konular */
  noTopic: string[];
  /** Deneme ekranındaki zaman kontrol noktaları */
  pace: string;
  /** Deneme ekranındaki ek not */
  note?: string;
  /** Alan seçilen sınav (YÖKDİL): sorular önce seçilen alandan gelir */
  fields?: boolean;
}

/** YÖKDİL alanları ve açıklamaları */
export const FIELDS: Record<Field, { n: string; d: string }> = {
  fen: { n: "Fen Bilimleri", d: "Fizik, kimya, biyoloji, yer ve çevre bilimleri, mühendislik" },
  saglik: { n: "Sağlık Bilimleri", d: "Tıp, hemşirelik, eczacılık, diş hekimliği, beslenme" },
  sosyal: { n: "Sosyal Bilimler", d: "Tarih, ekonomi, eğitim, psikoloji, hukuk, sosyoloji" },
};

export const RULES: Record<string, ExamRules> = {
  yds: { layout: MOCK_LAYOUT, readPer: 4, noSec: [], noTopic: [], pace: "16. soru ~20 dk · 26. soru ~35 dk · 40. soru ~60 dk" },
  // Dağılım ÖSYM'nin 2026-YÖKDİL/1 İngilizce kitapçıklarından. İlk 20 soru (kelime ve dilbilgisi) orada ayrılmıyor; 6 + 14 bizim ayrımımız.
  yokdil: {
    layout: [["kelime", 6], ["gramer", 14], ["cloze", 10], ["tamamlama", 11], ["ceviri", 12], ["paragraf", 6], ["bozan", 6], ["okuma", 15]],
    readPer: 3,
    noSec: ["diyalog", "restatement"],
    noTopic: ["t19", "t20"],
    pace: "20. soru ~25 dk · 30. soru ~40 dk · 40. soru ~60 dk",
    fields: true,
  },
};

/** Çalışma kaydı tutulabilen sınavlar */
export const EXAM_IDS = Object.keys(RULES);

export const rulesOf = (id: string): ExamRules => RULES[id] || RULES.yds;

const topics: Record<string, Topic[]> = {};
/** Sınavın konu listesi */
export function curriculumOf(id: string): Topic[] {
  if (!topics[id]) topics[id] = CURRICULUM.filter((c) => !rulesOf(id).noTopic.includes(c.id));
  return topics[id];
}
