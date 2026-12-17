// OPT-MOB-025 Ekran akışları: sınav ekleme + YÖKDİL alan seçimi, bir oturumu bitirme, deneme başlatıp bitirme
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react-native";
import React from "react";
import App from "../App";
import { nav } from "../src/lib/nav";
import { S } from "../src/lib/store";

// Ekran testinde telefon izni ve ağ yok: güvenli alan, bildirimler ve bulut taklit edilir
jest.mock("react-native-safe-area-context", () => require("react-native-safe-area-context/jest/mock").default);
jest.mock("../src/lib/notify", () => ({ syncReminders: async () => true }));
jest.mock("../src/lib/cloud", () => ({ ...jest.requireActual("../src/lib/cloud"), initCloud: () => {} }));

jest.setTimeout(60_000);

const press = async (el: any) => {
  await fireEvent.press(el);
};
/** Ekranda bu yazılı düğmelerden ilk bulunanın en son çizileni (açık oynatıcı ana ekranın üstündedir) */
const last = (texts: string[]) => {
  for (const t of texts) {
    const all = screen.queryAllByText(t);
    if (all.length) return all[all.length - 1];
  }
  return null;
};
/** Seçilebilir ilk şık */
const firstOpt = () => screen.queryAllByLabelText(/^[A-E]\) /).find((x: any) => !x.props.accessibilityState?.disabled) || null;

describe("OPT-MOB-025 ekran akışları", () => {
  test("YÖKDİL eklenir, alan seçilir ve Bugün ekranı açılır", async () => {
    await render(<App />);
    await press(await screen.findByLabelText(/^YÖKDİL\..*Ekle\.$/));
    await press(await screen.findByLabelText(/^Sağlık/));
    await waitFor(() => expect(S.profile.alan).toBe("saglik"));
    expect(screen.queryByText("Hangi alanda sınava gireceksin?")).toBeNull();
    expect(await screen.findByText("‹ Sınavlarım")).toBeTruthy();
    expect(screen.getByLabelText("YÖKDİL ayarları")).toBeTruthy();
  });

  test("günün oturumu baştan sona bitirilir ve kaydedilir", async () => {
    await render(<App />);
    await screen.findByText("Optik"); // açılış yüklemesi bitti
    await act(async () => nav.exam("yds"));
    const before = S.sessions.length;
    await press(await screen.findByText("Başla"));
    // İlk oturumda önce seviye testi önerilir; tanıyarak başlamayı seç
    const intro = screen.queryByText("Evet, eminim: beni tanıyarak başla");
    if (intro) await press(intro);
    // Oynatıcının plan adımı (ana ekrandaki Başla da ağaçta durduğu için en sondaki)
    await press(screen.getAllByText("Başla").at(-1));
    const ADV = ["Devam ›", "Listeme ekle ve devam ›", "Sorulara geç ›", "Teste geç ›", "Sonraki part ›", "Sonraki ›", "Bitir ›", "Etiketsiz geç", "Biliyorum"];
    // Analiz adımına ("Bitir") gelene kadar: ilerleme düğmesi varsa ona, yoksa seçilebilir ilk şıkka bas
    for (let i = 0; i < 400 && !screen.queryByText("Bitir"); i++) {
      const b = last(ADV) || firstOpt();
      if (!b) throw new Error("İlerlenecek düğme yok");
      await press(b);
    }
    expect(screen.getByText("Bitir")).toBeTruthy();
    expect(S.sessions.length).toBe(before + 1);
    expect(S.sessions.at(-1)!.n).toBeGreaterThan(0);
    await press(screen.getByText("Bitir"));
    await waitFor(() => expect(screen.queryByText("Bitir")).toBeNull());
  });

  test("mini deneme başlatılır, cevaplanır, bitirilir ve kaydedilir", async () => {
    await render(<App />);
    await screen.findByText("Optik"); // açılış yüklemesi bitti
    await act(async () => nav.exam("yds"));
    const before = S.mocks.length;
    await press(await screen.findByLabelText("Deneme"));
    await press(await screen.findByText(/^Mini deneme · 20 soru/));
    await press(screen.getByText("Denemeyi başlat"));
    // İlk soruyu A ile cevapla, sonra bitir (onay ister)
    await press(firstOpt());
    await press(screen.getByText("Bitir"));
    await press(screen.getByText("Emin misin? Bitir"));
    expect(await screen.findByText(/ · sonuç$/)).toBeTruthy();
    expect(S.mocks.length).toBe(before + 1);
    expect(S.mocks.at(-1)!.n).toBe(20);
    await press(screen.getAllByText("Bitir").at(-1));
  });
});
