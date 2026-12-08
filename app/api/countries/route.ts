import { loadRows, displayName } from "@/lib/covid-data";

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

export async function GET() {
  const countries = new Map<string, string>();

  for (const row of loadRows()) {
    if (ALLOWED.has(row.iso_alpha_3) && !countries.has(row.iso_alpha_3)) {
      countries.set(
        row.iso_alpha_3,
        displayName(row.iso_alpha_3, row.country_name),
      );
    }
  }

  const list = [...countries.entries()]
    .map(([code, name]) => ({ code, name }))
    .sort((a, b) => a.name.localeCompare(b.name));

  return Response.json(list);
}
