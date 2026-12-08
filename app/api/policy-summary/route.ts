import { loadRows, toNumberOrNull, displayName } from "@/lib/covid-data";
import { buildPolicySeries, allCorrelations } from "@/lib/policy";

export async function GET() {
  const byCountry = new Map<string, ReturnType<typeof loadRows>>();
  for (const row of loadRows()) {
    const list = byCountry.get(row.iso_alpha_3) ?? [];
    list.push(row);
    byCountry.set(row.iso_alpha_3, list);
  }

  const summary = [...byCountry.entries()]
    .map(([code, rows]) => {
      const points = buildPolicySeries(
        rows.map((r) => ({
          date: r.date,
          confirmed: toNumberOrNull(r.confirmed),
          stringency: toNumberOrNull(r.stringency_index),
        })),
      );
      return {
        code,
        name: displayName(code, rows[0].country_name),
        correlations: allCorrelations(points),
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name));

  return Response.json(summary);
}
