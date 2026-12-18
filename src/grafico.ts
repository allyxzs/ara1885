// grafico.ts — deterministic SVG bar chart from analysis chart data.
export interface ChartBar { label: string; value: number }
export function graficoSvg(bars: ChartBar[], title: string): string {
  const W = 720, rowH = 44, H = 70 + bars.length * rowH;
  const max = Math.max(1, ...bars.map(b => b.value));
  const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  let rows = "";
  bars.forEach((b, i) => {
    const y = 56 + i * rowH, w = Math.round(380 * b.value / max);
    rows += `<text x="24" y="${y + 16}" fill="#c7d3ea" font-size="15">${esc(b.label)}</text>` +
      `<rect x="250" y="${y}" width="380" height="20" rx="10" fill="#26324d"/>` +
      `<rect x="250" y="${y}" width="${w}" height="20" rx="10" fill="#fbbf24"/>` +
      `<text x="642" y="${y + 16}" fill="#eef3ff" font-size="15" font-weight="bold">${b.value}</text>`;
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}">` +
    `<rect width="${W}" height="${H}" rx="18" fill="#0d1322"/>` +
    `<text x="24" y="34" fill="#eef3ff" font-size="19" font-weight="bold">${esc(title)}</text>${rows}</svg>\n`;
}
