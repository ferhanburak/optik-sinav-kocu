// OPT-MOB-016 tarih ve biçim yardımcıları
import * as D from "../src/lib/dates";

describe("OPT-MOB-016 dates", () => {
  test("ymd/parse gidiş-dönüş tutarlı", () => { expect(D.ymd(D.parse("2026-03-09"))).toBe("2026-03-09"); });
  test("addDays ay ve yıl sınırını geçer, artık yılı bilir", () => {
    expect(D.addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(D.addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(D.addDays("2027-02-28", 1)).toBe("2027-03-01");
    expect(D.addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(D.addDays("2026-05-05", 0)).toBe("2026-05-05");
  });
  test("diffDays işaretli ve yaz saati geçişinde tam gün verir", () => {
    expect(D.diffDays("2026-01-01", "2026-01-11")).toBe(10);
    expect(D.diffDays("2026-01-11", "2026-01-01")).toBe(-10);
    expect(D.diffDays("2026-03-20", "2026-04-05")).toBe(16);
    expect(D.diffDays("2026-10-20", "2026-11-05")).toBe(16);
  });
  test("dow haftanın gününü verir (Pazar 0)", () => { expect(D.dow("2026-11-29")).toBe(0); expect(D.dow("2026-11-30")).toBe(1); });
  test("isYmd geçerli tarihi kabul, geçersizi reddeder", () => {
    expect(D.isYmd("2026-02-28")).toBe(true);
    for (const b of ["2026-02-30", "2026-13-01", "2026-1-1", "", "abc", "2026-02-28 ", "20260228"]) expect(D.isYmd(b)).toBe(false);
  });
  test("isHm 00:00–23:59 arasını kabul eder", () => {
    for (const g of ["00:00", "09:05", "23:59"]) expect(D.isHm(g)).toBe(true);
    for (const b of ["24:00", "12:60", "9:05", "1205", "", "12:5"]) expect(D.isHm(b)).toBe(false);
  });
  test("mmss ve hhmmss", () => {
    expect(D.mmss(0)).toBe("00:00"); expect(D.mmss(65)).toBe("01:05"); expect(D.mmss(3599)).toBe("59:59");
    expect(D.hhmmss(3661)).toBe("01:01:01");
  });
  test("pct sıfıra bölmez ve yuvarlar", () => {
    expect(D.pct(1, 0)).toBe(0); expect(D.pct(1, 3)).toBe(33); expect(D.pct(2, 3)).toBe(67); expect(D.pct(5, 5)).toBe(100);
  });
  test("fmtDate / fmtShort Türkçe ay ve gün adı", () => {
    expect(D.fmtDate("2026-11-29")).toBe("29 Kasım Paz");
    expect(D.fmtShort("2026-10-21")).toBe("21 Eki");
  });
  test("uid benzersizdir", () => { expect(new Set(Array.from({ length: 500 }, D.uid)).size).toBe(500); });
  test("shuffle aynı elemanları verir ve girdiyi değiştirmez", () => {
    const a = [1, 2, 3, 4, 5, 6];
    const s = D.shuffle(a);
    expect(a).toEqual([1, 2, 3, 4, 5, 6]);
    expect([...s].sort()).toEqual(a);
    expect(D.shuffle([])).toEqual([]);
  });
});
