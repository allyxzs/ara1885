// main.ts — CLI: demo | organize <file.json> | grafico [file] | serve | --version
import { readFileSync, writeFileSync } from "node:fs";
import { analyzeInput, demoAnalysis, demoSummary } from "./core.ts";
import { graficoSvg } from "./grafico.ts";
import { serve } from "./servidor.ts";

const args = process.argv.slice(2);
const langIdx = args.indexOf("--lang");
const lang = langIdx >= 0 ? (args[langIdx + 1] ?? "en") : "en";
const cmd = args.find(a => !a.startsWith("--") && a !== lang) ?? "demo";

if (args.includes("--version") || cmd === "version") {
  console.log("ara1885 1.0.0");
} else if (cmd === "demo") {
  console.log(demoSummary(lang));
} else if (cmd === "organize") {
  const file = args[args.indexOf(cmd) + 1];
  if (!file) { console.error("usage: ara1885 organize <file.json>"); process.exit(2); }
  console.log(JSON.stringify(analyzeInput(JSON.parse(readFileSync(file, "utf-8"))), null, 2));
} else if (cmd === "grafico") {
  const svg = graficoSvg(demoAnalysis().chart, "ARA 1885 Trip Photo Organizer");
  const file = args[args.indexOf(cmd) + 1];
  if (file && !file.startsWith("--")) writeFileSync(file, svg); else process.stdout.write(svg);
} else if (cmd === "serve") {
  serve();
} else {
  console.error(`unknown command: $organize (demo|organize|grafico|serve|--version)`);
  process.exit(2);
}
