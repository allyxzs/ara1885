// core.ts — Trip Photo Organizer domain core (pure, testable).
export interface Photo { file: string; day: string; place: string; mb: number; backedUp: boolean }
export interface DayGroup { day: string; places: string[]; count: number; mb: number; backedPct: number }
export interface Analysis {
  totalPhotos: number; totalMb: number; days: DayGroup[];
  places: { place: string; count: number }[];
  unbacked: number; unbackedMb: number; backupMinutes: number;
  risk: "low" | "medium" | "high"; bestDay: string | null;
  notes: { code: string; value: string }[];
  chart: { label: string; value: number }[];
}
const round1 = (x: number) => Math.round(x * 10) / 10;

export function organize(photos: Photo[]): Analysis {
  if (!Array.isArray(photos)) throw new Error("photos must be a list");
  const byDay = new Map<string, Photo[]>(), byPlace = new Map<string, number>();
  let totalMb = 0, unbacked = 0, unbackedMb = 0;
  for (const p of photos) {
    if (!p || typeof p.day !== "string" || typeof p.place !== "string" ||
        typeof p.mb !== "number" || p.mb < 0) throw new Error("invalid photo entry");
    byDay.set(p.day, [...(byDay.get(p.day) ?? []), p]);
    byPlace.set(p.place, (byPlace.get(p.place) ?? 0) + 1);
    totalMb += p.mb;
    if (!p.backedUp) { unbacked++; unbackedMb += p.mb; }
  }
  const days: DayGroup[] = [...byDay.entries()].sort().map(([day, ps]) => ({
    day, places: [...new Set(ps.map(p => p.place))].sort(), count: ps.length,
    mb: round1(ps.reduce((s, p) => s + p.mb, 0)),
    backedPct: ps.length ? Math.round(100 * ps.filter(p => p.backedUp).length / ps.length) : 100,
  }));
  const places = [...byPlace.entries()].map(([place, count]) => ({ place, count }))
    .sort((a, b) => b.count - a.count || a.place.localeCompare(b.place));
  const ratio = photos.length ? unbacked / photos.length : 0;
  const risk = unbacked === 0 ? "low" : ratio > 0.25 ? "high" : "medium";
  const best = days.reduce<DayGroup | null>((m, d) => (!m || d.count > m.count ? d : m), null);
  const notes = unbacked > 0
    ? [{ code: "note_backup", value: String(unbacked) }]
    : [{ code: "note_done", value: "" }];
  if (best) notes.push({ code: "note_day", value: `${best.day} (${best.count})` });
  notes.push({ code: "note_places", value: String(places.length) });
  return {
    totalPhotos: photos.length, totalMb: round1(totalMb), days, places,
    unbacked, unbackedMb: round1(unbackedMb),
    backupMinutes: Math.ceil(unbackedMb / 30), risk,
    bestDay: best ? best.day : null, notes,
    chart: days.map(d => ({ label: d.day, value: d.count })),
  };
}

function batch(day: string, place: string, count: number, mbEach: number, backed: number): Photo[] {
  return Array.from({ length: count }, (_, i) => ({
    file: `${place}-${i + 1}.jpg`, day, place, mb: mbEach, backedUp: i < backed,
  }));
}
export const DEMO_PHOTOS: Photo[] = [
  ...batch("2026-12-10", "Lisbon", 96, 7.1, 96),
  ...batch("2026-12-11", "Sintra", 64, 6.8, 40),
  ...batch("2026-12-12", "Porto", 110, 7.4, 110),
  ...batch("2026-12-13", "Douro", 72, 6.5, 0),
];
export function demoAnalysis(): Analysis { return organize(DEMO_PHOTOS); }
export function demoSummary(lang: string): string {
  const d = demoAnalysis();
  const head = { en: "Trip Photo Organizer", pt: "Organizador de Fotos de Viagem",
    es: "Organizador de Fotos de Viaje" }[lang] ?? "Trip Photo Organizer";
  return `ARA 1885 ${head} — demo (2026-12-18)\n` +
    `photos=${d.totalPhotos} totalMb=${d.totalMb} days=${d.days.length} places=${d.places.length} ` +
    `unbacked=${d.unbacked} risk=${d.risk} backupMinutes=${d.backupMinutes}`;
}

export function analyzeInput(input: { photos: Photo[] }): Analysis {
  return organize(input?.photos);
}
