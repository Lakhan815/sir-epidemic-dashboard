import { loadRows, toNumberOrNull } from "@/lib/covid-data";
import { rollingSIR } from "@/lib/rolling";

const INDICES = [
  "government_response_index",
  "stringency_index",
  "containment_health_index",
  "economic_support_index",
];

export async function GET(
  request: Request,
  { params }: { params: Promise<{ code: string }> },
) {
  const { code } = await params;
  const rows = loadRows()
    .filter(
      (r) => r.iso_alpha_3 === code.toUpperCase() && r.date <= "2022-12-31",
    )
    .sort((a, b) => a.date.localeCompare(b.date));
  if (rows.length === 0)
    return Response.json({ error: "Country not found" }, { status: 404 });

  const sir = rollingSIR(
    rows.map((r) => ({
      date: r.date,
      confirmed: toNumberOrNull(r.confirmed),
      deaths: toNumberOrNull(r.deaths),
      recovered: toNumberOrNull(r.recovered),
    })),
    Number(rows[0].population),
  );

  const policies = INDICES.map((key) => {
    const raw = rows.map((r) =>
      toNumberOrNull((r as unknown as Record<string, string>)[key] ?? ""),
    );
    const smooth = raw.map((_, i) => {
      const v = raw
        .slice(Math.max(i - 30, 0), i + 30)
        .filter((x): x is number => x !== null);
      return v.length ? v.reduce((a, b) => a + b, 0) / v.length : null;
    });
    return { key, smooth };
  });

  return Response.json({ ...sir, dates: rows.map((r) => r.date), policies });
}
