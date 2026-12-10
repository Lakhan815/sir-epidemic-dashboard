export type PolicyRow = {
  date: string;
  confirmed: number | null;
  stringency: number | null;
};

export type PolicyPoint = {
  date: string;
  stringency: number | null;
  beta: number | null;
};

export type Correlation = {
  lag: number;
  r: number | null;
  n: number;
};

export const LAGS = [0, 14, 28];

export function buildPolicySeries(
  rows: PolicyRow[],
  gamma = 0.1,
  lastDate = "2022-12-31",
): PolicyPoint[] {
  const kept = rows.filter((r) => r.date <= lastDate);

  const newCases = kept.map((r, i) => {
    const prev = i > 0 ? kept[i - 1].confirmed : null;
    if (r.confirmed === null || prev === null) return null;
    return Math.max(r.confirmed - prev, 0);
  });

  const avg7 = newCases.map((_, i) => {
    if (i < 6) return null;
    const window = newCases.slice(i - 6, i + 1);
    if (window.some((v) => v === null)) return null;
    return (window as number[]).reduce((a, b) => a + b, 0) / 7;
  });

  return kept.map((r, i) => {
    const now = avg7[i];
    const before = i >= 14 ? avg7[i - 14] : null;
    const beta =
      now !== null && before !== null && now > 20 && before > 20
        ? Math.log(now / before) / 14 + gamma
        : null;
    return { date: r.date, stringency: r.stringency, beta };
  });
}

export function lagCorrelation(
  points: PolicyPoint[],
  lag: number,
  from = 0,
  to = points.length,
  minN = 30,
): Correlation {
  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = Math.max(lag, from); i < Math.min(to, points.length); i++) {
    const x = points[i - lag].stringency;
    const y = points[i].beta;
    if (x !== null && y !== null) {
      xs.push(x);
      ys.push(y);
    }
  }

  const n = xs.length;
  if (n < minN) return { lag, r: null, n };
  if (new Set(xs).size === 1) return { lag, r: null, n };

  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let denX = 0;
  let denY = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    denX += (xs[i] - meanX) ** 2;
    denY += (ys[i] - meanY) ** 2;
  }
  if (denX === 0 || denY === 0) return { lag, r: null, n };
  return { lag, r: num / Math.sqrt(denX * denY), n };
}

export function allCorrelations(points: PolicyPoint[]): Correlation[] {
  return LAGS.map((lag) => lagCorrelation(points, lag));
}
