// YÖKDİL alanları: daha önce yazılmış soruların alanı. Yeni sorularda alan soruyla birlikte yazılır (fld).
// Parçalı sorular grup numarasıyla ("g401"), diğerleri banka kimliğiyle (bid) etiketlenir.
// Etiketsiz sorular genel sayılır ve her alanda kullanılabilir.
import type { Field } from "../types";

export const FIELD_OF: Record<string, Field> = {
  // Okuma parçaları
  g1: "fen", g2: "saglik", g3: "sosyal", g401: "sosyal", g402: "fen", g403: "fen", g601: "fen", g602: "sosyal", g603: "sosyal", g604: "fen",
  bfpal7y: "fen", b3653qp: "fen", b1e50azw: "sosyal",
  // Cloze parçaları
  g4: "saglik", g5: "fen", g501: "saglik", g502: "sosyal",
  // Çeviri
  b133jovh: "sosyal", bd8fjqu: "saglik", bic76gw: "sosyal", bvfmhdn: "fen", b3mvtdt: "saglik", boietb8: "sosyal",
  bv3jng1: "fen", bsbd37f: "saglik", bpshbce: "sosyal", bc0q2b8: "saglik", b1rneqow: "sosyal", bx9fy2p: "sosyal",
  bnxaa2k: "saglik", b1qzl4ej: "fen", b110vp8v: "sosyal", bxrhzpr: "fen", bwwkb0o: "saglik", b1lithcu: "sosyal",
  b1h29b00: "fen", b1wrc0wg: "saglik", b3lu6pn: "sosyal", balsv7j: "fen", bnunc8u: "saglik", bxntbuk: "sosyal",
  // Paragraf tamamlama
  ba5dpl8: "sosyal", b1cloebh: "fen", b7spjyo: "fen", bkfgdeb: "saglik", b1t2h8mp: "fen", blfgtgz: "sosyal",
  b1r0mh6y: "saglik", bw6dbi6: "sosyal", bj6ro54: "fen", b1lwypfr: "sosyal", b1n0c5y5: "saglik", b161g88h: "sosyal",
  // Anlamı bozan cümle
  b2iw8sb: "sosyal", b12cm6xa: "sosyal", bht31sw: "sosyal", b8m647a: "sosyal", b1jj6nh6: "fen", bq25rym: "fen",
  bkbwjt7: "fen", bga5gv3: "fen", b16io9tq: "sosyal", bgzqmq4: "sosyal", b1vlsbpp: "sosyal", b1nufv9r: "fen",
  // Cümle tamamlama
  b1mlceux: "fen", bdtxr4w: "saglik", bhx19kq: "fen", b1gpxv8m: "fen", b1q56jp3: "fen", b1axoccy: "fen", b1g5cfd: "saglik",
  b1xnzvzq: "sosyal", b43ssqg: "fen", btvsi03: "sosyal", bsf1e5h: "sosyal", b12ts949: "sosyal", b14an9rr: "sosyal",
  bo3yf1d: "sosyal", b10mngso: "sosyal", b1bqh66x: "sosyal", b136slm8: "sosyal",
};
