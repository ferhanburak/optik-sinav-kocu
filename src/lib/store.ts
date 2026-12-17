// Uygulama durumu: sınav başına bir değiştirilebilir nesne + AsyncStorage'a kayıt + React aboneliği
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useSyncExternalStore } from "react";
import { curriculumOf, EXAM_IDS } from "../data/exams";
import type { Profile, State } from "../types";
import { addDays, today } from "./dates";
import { nextUpd } from "./sync";

/** Her sınavın kaydı ayrı anahtarda durur (YDS: "optik-yds-v2") */
const keyOf = (id: string) => `optik-${id}-v2`;

export function defaultProfile(): Profile {
  return { examDate: addDays(today(), 60), target: 70, dailyMin: 75, time: "13:58", vocabTime: "21:30", defterDay: 0, defterTime: "18:57", days: [0, 1, 2, 3, 4, 5, 6], format: "step", remind: true };
}

export function defaultState(id = "yds"): State {
  return {
    v: 2, onboarded: false, tanima: false, profile: defaultProfile(),
    topics: curriculumOf(id).map((c, i) => ({ id: c.id, status: i === 1 ? "aktif" : "bekliyor" })),
    fams: {}, attempts: [], mistakes: [], vocab: [], sessions: [], decisions: [], mocks: [], skips: [], todos: [], seen: {}, topicLog: {}, dayMode: {},
  };
}

export function normalize(s: any, id = "yds"): State {
  const list = curriculumOf(id);
  const d = defaultState(id);
  if (!s || s.v !== 2) return d;
  s = Object.assign(d, s);
  delete s.exams; // yalnızca bulut kaydında bulunur (bkz. sync.ts)
  for (const k of ["attempts", "mistakes", "vocab", "sessions", "decisions", "mocks", "skips", "todos"]) if (!Array.isArray(s[k])) s[k] = [];
  for (const k of ["fams", "seen", "topicLog", "dayMode"]) if (!s[k] || typeof s[k] !== "object") s[k] = {};
  s.profile = Object.assign(defaultProfile(), s.profile || {});
  if (!Array.isArray(s.topics) || s.topics.length !== list.length)
    s.topics = list.map((c) => (s.topics || []).find((t: any) => t.id === c.id) || { id: c.id, status: "bekliyor" });
  if (!s.topics.some((t: any) => t.status === "aktif")) {
    const next = s.topics.find((t: any, i: number) => i > 0 && t.status === "bekliyor");
    if (next) next.status = "aktif";
  }
  return s as State;
}

/** Açık sınavın durumu. Fonksiyonlar bunu yerinde değiştirir, sonra save() çağırır. */
export let S: State = defaultState();
/** Açık (ya da en son açılan) sınav */
export let examId = "yds";
/** Kaydı olan sınavların durumları; S her zaman all[examId] ile aynı nesnedir */
const all: Record<string, State> = { yds: S };

/** Açık sınavın konu listesi */
export const curriculum = () => curriculumOf(examId);
/** Bir sınavın durumu; hiç açılmadıysa boş durum döner (kaydedilmez) */
export const stateOf = (id: string): State => all[id] || defaultState(id);
/** Kaydı olan bütün sınavlar */
export const allStates = (): Record<string, State> => ({ ...all });
/** Sorunun en son görüldüğü gün. Soru bankası ortak olduğu için bütün sınavlara bakar. */
export const seenOn = (bid: string): string => Object.values(all).reduce((m, x) => ((x.seen[bid] || "") > m ? x.seen[bid] : m), "");

let version = 0;
const subs = new Set<() => void>();
const emit = () => {
  version++;
  subs.forEach((f) => f());
};

function trim(s: State) {
  s.attempts = s.attempts.slice(-1500);
  s.mistakes = s.mistakes.slice(-150);
  s.vocab = s.vocab.slice(-700);
  s.sessions = s.sessions.slice(-200);
  s.decisions = s.decisions.slice(-60);
  s.mocks = s.mocks.slice(-30);
  s.skips = s.skips.slice(-60);
  const ks = Object.keys(s.seen);
  if (ks.length > 900) {
    const cut = addDays(today(), -30);
    ks.forEach((k) => {
      if (s.seen[k] < cut) delete s.seen[k];
    });
  }
}

let timer: ReturnType<typeof setTimeout> | undefined;
const savedSubs = new Set<() => void>();
/** Her yerel değişiklikten sonra çağrılır (bulut eşitlemesi buna abone olur). */
export function onSaved(f: () => void) {
  savedSubs.add(f);
  return () => savedSubs.delete(f);
}
const changed = () => savedSubs.forEach((f) => f());

const dirty = new Set<string>();
/** Sınavı kısa bir gecikmeyle cihaza yazar. Arada başka sınav açılsa da her kayıt kendi anahtarına gider. */
function persist(id: string) {
  dirty.add(id);
  clearTimeout(timer);
  timer = setTimeout(() => {
    for (const k of dirty) if (all[k]) AsyncStorage.setItem(keyOf(k), JSON.stringify(all[k])).catch(() => {});
    dirty.clear();
  }, 400);
}

/** Sınavın durumunu değiştirir; açık sınavsa S de yeni nesneyi gösterir. */
function put(id: string, next: State) {
  trim(next);
  all[id] = next;
  if (id === examId) S = next;
  persist(id);
}

/** Açık sınavdaki değişikliği ekrana yansıtır ve kısa bir gecikmeyle cihaza yazar. */
export function save() {
  S.upd = nextUpd(S.upd);
  trim(S);
  emit();
  persist(examId);
  changed();
}

/** Sınavı açar: bundan sonra S o sınavın durumudur. İlk kez açılan sınav boş başlar; bildirim tercihi ortaktır. */
export function openExam(id: string) {
  if (!EXAM_IDS.includes(id)) return;
  if (!all[id]) {
    all[id] = defaultState(id);
    all[id].profile.remind = S.profile.remind;
  }
  examId = id;
  S = all[id];
  emit();
}

/** Bildirim tercihi bütün sınavlar için ortaktır. */
export function setRemind(on: boolean) {
  for (const id of Object.keys(all)) {
    all[id].profile.remind = on;
    all[id].upd = nextUpd(all[id].upd);
    persist(id);
  }
  emit();
  changed();
}

/** Durumu dışarıdan (ör. buluttan birleştirilmiş hâliyle) değiştirir; yerel değişiklik sayılmaz. */
export function replaceState(next: State, id = examId) {
  put(id, normalize(next, id));
  emit();
}

export async function load() {
  for (const id of EXAM_IDS) {
    delete all[id];
    try {
      const raw = await AsyncStorage.getItem(keyOf(id));
      if (raw) all[id] = normalize(JSON.parse(raw), id);
    } catch {}
  }
  if (!all[examId]) all[examId] = defaultState(examId);
  S = all[examId];
  emit();
}

/** Yalnızca verilen sınavın çalışma verilerini siler; diğer sınavlara dokunmaz. */
export function resetExam(id = examId) {
  const next = defaultState(id);
  next.profile.remind = stateOf(id).profile.remind;
  next.upd = nextUpd(stateOf(id).upd);
  put(id, next);
  emit();
  changed();
}

/** Durum her değiştiğinde bileşeni yeniden çizer. */
export function useStore(): State {
  useSyncExternalStore(
    (f) => {
      subs.add(f);
      return () => subs.delete(f);
    },
    () => version,
  );
  return S;
}
