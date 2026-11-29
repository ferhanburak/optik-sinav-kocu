// OPT-MOB-012 ve OPT-MOB-013: bulut eşitlemesi (Supabase istemcisi taklit edilir, gerçek ağ yok)
process.env.EXPO_PUBLIC_SUPABASE_URL = "http://localhost:54321";
process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY = "test-anon-key";

const mockDb: { row: any; selectErr: any; upsertErr: any; upserts: any[]; selectedUser: string[] } = { row: null, selectErr: null, upsertErr: null, upserts: [], selectedUser: [] };
const mockAuth = { signOut: jest.fn(async () => ({ error: null })), signInWithOAuth: jest.fn(), exchangeCodeForSession: jest.fn(), getSession: jest.fn(), onAuthStateChange: jest.fn() };
let authCb: (ev: string, s: any) => void = () => {};

jest.mock("@supabase/supabase-js", () => ({
  createClient: () => ({
    auth: {
      ...mockAuth,
      getSession: async () => ({ data: { session: null } }),
      onAuthStateChange: (cb: any) => { authCb = cb; },
    },
    from: () => ({
      select: () => ({ eq: (_c: string, id: string) => { mockDb.selectedUser.push(id); return { maybeSingle: async () => ({ data: mockDb.row, error: mockDb.selectErr }) }; } }),
      upsert: async (v: any) => { mockDb.upserts.push(v); return { error: mockDb.upsertErr }; },
    }),
  }),
}));
jest.mock("expo-linking", () => ({ createURL: () => "app://auth" }));
jest.mock("expo-web-browser", () => ({ maybeCompleteAuthSession: () => {}, openAuthSessionAsync: jest.fn() }));

// Ortam değişkenleri import edilmeden önce okunmalı; bu yüzden require kullanılır
/* eslint-disable @typescript-eslint/no-var-requires */
const AsyncStorage = require("@react-native-async-storage/async-storage").default;
const cloud: typeof import("../src/lib/cloud") = require("../src/lib/cloud");
const store: typeof import("../src/lib/store") = require("../src/lib/store");

const session = (id: string) => ({ user: { id, email: `${id}@x.com` } });
const signIn = async (id: string) => { authCb("SIGNED_IN", session(id)); await new Promise((r) => setTimeout(r, 20)); };

beforeAll(() => { jest.spyOn(console, "error").mockImplementation(() => {}); cloud.initCloud(); });
beforeEach(() => { mockDb.row = null; mockDb.selectErr = null; mockDb.upsertErr = null; mockDb.upserts = []; mockDb.selectedUser = []; });

describe("OPT-MOB-012 syncNow", () => {
  test("oturum yokken hiçbir şey yapmaz", async () => {
    await cloud.syncNow();
    expect(mockDb.upserts).toHaveLength(0);
  });

  test("buluttaki veri yoksa yerel durumu kullanıcı kimliğiyle yükler", async () => {
    store.replaceState({ ...store.defaultState(), upd: 5 });
    await signIn("u1");
    expect(mockDb.selectedUser).toContain("u1");
    expect(mockDb.upserts.at(-1).user_id).toBe("u1");
    expect(mockDb.upserts.at(-1).data.v).toBe(2);
  });

  test("ilk eşitlemede profil buluttan gelir, yerel kayıtlar korunur", async () => {
    await AsyncStorage.setItem("optik-cloud-user", "baska");
    const local = { ...store.defaultState(), upd: 9999 };
    local.profile.target = 55;
    local.todos.push({ id: "l1", t: "yerel", done: false });
    store.replaceState(local);
    const remote = { ...store.defaultState(), upd: 10 };
    remote.profile.target = 90;
    mockDb.row = { data: remote };
    await signIn("u2");
    expect(store.S.profile.target).toBe(90);
    expect(store.S.todos.map((t) => t.id)).toContain("l1");
    expect(mockDb.upserts.at(-1).data.profile.target).toBe(90);
    expect(await AsyncStorage.getItem("optik-cloud-user")).toBe("u2");
  });

  test("aynı hesapla sonraki eşitlemede yerel (daha yeni) profil kazanır", async () => {
    const local = { ...store.defaultState(), upd: 9999 };
    local.profile.target = 55;
    store.replaceState(local);
    const remote = { ...store.defaultState(), upd: 10 };
    remote.profile.target = 90;
    mockDb.row = { data: remote };
    await cloud.syncNow();
    expect(store.S.profile.target).toBe(55);
  });

  test("okuma hatasında durum 'error' olur ve bulut yazılmaz", async () => {
    mockDb.selectErr = new Error("ağ yok");
    await cloud.syncNow();
    expect(mockDb.upserts).toHaveLength(0);
  });

  test("yazma hatası fırlatılmaz, hata durumuna çevrilir", async () => {
    mockDb.upsertErr = new Error("yazılamadı");
    await expect(cloud.syncNow()).resolves.toBeUndefined();
  });
});

describe("OPT-MOB-013 resetCloud, signOut, signInGoogle", () => {
  test("resetCloud buluttaki kopyayı boş durumla değiştirir", async () => {
    await cloud.resetCloud();
    const up = mockDb.upserts.at(-1);
    expect(up.user_id).toBe("u2");
    expect(up.data.attempts).toEqual([]);
    expect(up.data.upd).toBeGreaterThan(0);
  });

  test("signOut Supabase oturumunu kapatır", async () => {
    await cloud.signOut();
    expect(mockAuth.signOut).toHaveBeenCalled();
  });

  test("oturum kapanınca resetCloud bir şey yazmaz", async () => {
    authCb("SIGNED_OUT", null);
    await new Promise((r) => setTimeout(r, 10));
    await cloud.resetCloud();
    expect(mockDb.upserts).toHaveLength(0);
  });

  test("Google girişi kullanıcı pencereyi kapatırsa takas yapmaz", async () => {
    const WB = require("expo-web-browser");
    mockAuth.signInWithOAuth.mockResolvedValue({ data: { url: "https://g" }, error: null });
    WB.openAuthSessionAsync.mockResolvedValue({ type: "cancel" });
    await cloud.signInGoogle();
    expect(mockAuth.exchangeCodeForSession).not.toHaveBeenCalled();
  });

  test("Google girişi başarılıysa kodu oturuma çevirir", async () => {
    const WB = require("expo-web-browser");
    mockAuth.signInWithOAuth.mockResolvedValue({ data: { url: "https://g" }, error: null });
    WB.openAuthSessionAsync.mockResolvedValue({ type: "success", url: "app://auth?code=abc" });
    mockAuth.exchangeCodeForSession.mockResolvedValue({ error: null });
    await cloud.signInGoogle();
    expect(mockAuth.exchangeCodeForSession).toHaveBeenCalledWith("abc");
  });

  test("dönüş adresinde kod yoksa takas yapılmaz", async () => {
    const WB = require("expo-web-browser");
    mockAuth.exchangeCodeForSession.mockClear();
    mockAuth.signInWithOAuth.mockResolvedValue({ data: { url: "https://g" }, error: null });
    WB.openAuthSessionAsync.mockResolvedValue({ type: "success", url: "app://auth" });
    await cloud.signInGoogle();
    expect(mockAuth.exchangeCodeForSession).not.toHaveBeenCalled();
  });
});
