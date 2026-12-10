export type DayRow = {
  date: string;
  confirmed: number | null;
  deaths: number | null;
  recovered: number | null;
};
type State = [number, number, number];

function simulate(
  y0: State,
  beta: number,
  gamma: number,
  N: number,
  days: number,
) {
  const f = ([S, I]: State): State => {
    const inf = (beta * S * I) / N;
    return [-inf, inf - gamma * I, gamma * I];
  };
  const add = (y: State, k: State, h: number) =>
    y.map((v, i) => v + h * k[i]) as State;
  const out: State[] = [y0];
  let y = y0;
  const h = 0.25;
  for (let step = 1; step <= (days - 1) * 4; step++) {
    const k1 = f(y);
    const k2 = f(add(y, k1, h / 2));
    const k3 = f(add(y, k2, h / 2));
    const k4 = f(add(y, k3, h));
    y = y.map(
      (v, i) => v + (h / 6) * (k1[i] + 2 * k2[i] + 2 * k3[i] + k4[i]),
    ) as State;
    if (step % 4 === 0) out.push(y);
  }
  return out;
}

function fitWindow(rows: DayRow[], N: number) {
  const R0 = (rows[0].recovered ?? 0) + (rows[0].deaths ?? 0);
  const I0 = Math.max(rows[0].confirmed! - R0, 1);
  const y0: State = [N - I0 - R0, I0, R0];
  const residuals = (b: number, g: number) =>
    simulate(y0, b, g, N, rows.length).map(
      (s, i) => Math.log(s[1] + s[2] + 1) - Math.log(rows[i].confirmed! + 1),
    );
  const cost = (r: number[]) => r.reduce((a, v) => a + v * v, 0);

  let [beta, gamma] = [0.2, 0.1];
  for (const b of [0.4, 0.5, 0.6, 0.9])
    if (cost(residuals(b, 0.1)) < cost(residuals(beta, 0.1))) beta = b;

  let damping = 1e-3;
  let r = residuals(beta, gamma);
  for (let it = 0; it < 60 && damping < 1e8; it++) {
    const e = 1e-6;
    const jb = residuals(beta + e, gamma).map((v, i) => (v - r[i]) / e);
    const jg = residuals(beta, gamma + e).map((v, i) => (v - r[i]) / e);
    const dot = (a: number[], c: number[]) =>
      a.reduce((s, v, i) => s + v * c[i], 0);
    const a = dot(jb, jb) * (1 + damping) + 1e-12;
    const d = dot(jg, jg) * (1 + damping) + 1e-12;
    const c = dot(jb, jg);
    const det = a * d - c * c;
    if (!det) break;
    const nb = Math.max(0, beta - (d * dot(jb, r) - c * dot(jg, r)) / det);
    const ng = Math.max(0, gamma - (a * dot(jg, r) - c * dot(jb, r)) / det);
    const next = residuals(nb, ng);
    if (cost(next) < cost(r)) {
      [beta, gamma, r] = [nb, ng, next];
      damping /= 10;
    } else damping *= 10;
  }
  return { beta, gamma, sim: simulate(y0, beta, gamma, N, rows.length) };
}

export function rollingSIR(rows: DayRow[], N: number, size = 14) {
  const params: {
    date: string;
    beta: number;
    gamma: number;
    r0: number | null;
  }[] = [];
  const segments: { date: string; S: number; I: number; R: number }[] = [];
  let nextSegment = 0;
  for (let i = 0; i + size <= rows.length; i++) {
    const win = rows.slice(i, i + size);
    if (win.some((d) => d.confirmed === null) || !win[0].confirmed) continue;
    const { beta, gamma, sim } = fitWindow(win, N);
    params.push({
      date: win[0].date,
      beta,
      gamma,
      r0: gamma > 1e-4 ? beta / gamma : null,
    });
    if (i >= nextSegment) {
      sim.forEach(([S, I, R], k) =>
        segments.push({ date: win[k].date, S, I, R }),
      );
      nextSegment = i + size;
    }
  }
  return { params, segments };
}
