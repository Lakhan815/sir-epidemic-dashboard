import { loadRows, toNumberOrNull } from "@/lib/covid-data";
import { buildPolicySeries, allCorrelations } from "@/lib/policy";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const rows = loadRows().filter((r) => r.iso_alpha_3 === code.toUpperCase());

  if (rows.length === 0) {
    return Response.json({ error: "Country not found" }, { status: 404 });
  }

  const points = buildPolicySeries(
    rows.map((r) => ({
      date: r.date,
      confirmed: toNumberOrNull(r.confirmed),
      stringency: toNumberOrNull(r.stringency_index),
    })),
  );

  return Response.json({
    country: rows[0].country_name,
    points,
    correlations: allCorrelations(points),
  });
}
