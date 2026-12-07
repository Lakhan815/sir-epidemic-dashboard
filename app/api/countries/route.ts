import { loadRows } from "@/lib/covid-data";

const ALLOWED = new Set([
  "USA",
  "CHN",
  "RUS",
  "GBR",
  "FRA",
  "JPN",
  "BRA",
  "ZAF",
  "KOR",
]);

const DISPLAY_NAMES: Record<string, string> = {
  USA: "America",
  GBR: "England",
  KOR: "South Korea",
  RUS: "Russia",
};

export async function GET() {
  const countries = new Map<string, string>();

  for (const row of loadRows()) {
    if (ALLOWED.has(row.iso_alpha_3) && !countries.has(row.iso_alpha_3)) {
      countries.set(
        row.iso_alpha_3,
        DISPLAY_NAMES[row.iso_alpha_3] ?? row.country_name,
      );
    }
  }

  const list = [...countries.entries()]
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return Response.json(list);
}
