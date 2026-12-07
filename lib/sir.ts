export type SIRParams = {
  beta: number;
  gamma: number;
  population: number;
  initialInfected: number;
  days: number;
};

export type SIRPoint = {
  day: number;
  S: number;
  I: number;
  R: number;
};

export function simulateSIR({
  beta,
  gamma,
  population,
  initialInfected,
  days,
}: SIRParams): SIRPoint[] {
  let S = population - initialInfected;
  let I = initialInfected;
  let R = 0;

  const points: SIRPoint[] = [{ day: 0, S, I, R }];

  for (let day = 1; day <= days; day++) {
    const newInfections = (beta * S * I) / population;
    const newRecoveries = gamma * I;

    S -= newInfections;
    I += newInfections - newRecoveries;
    R += newRecoveries;

    points.push({ day, S, I, R });
  }

  return points;
}

export function estimateGrowthRate(
  confirmed: (number | null)[],
  threshold = 100,
  windowDays = 21,
): number | null {
  const start = confirmed.findIndex((v) => v !== null && v >= threshold);
  if (start === -1) return null;

  const xs: number[] = [];
  const ys: number[] = [];
  for (let i = start; i < start + windowDays && i < confirmed.length; i++) {
    const v = confirmed[i];
    if (v !== null && v > 0) {
      xs.push(i - start);
      ys.push(Math.log(v));
    }
  }
  if (xs.length < 5) return null;

  const n = xs.length;
  const meanX = xs.reduce((a, b) => a + b, 0) / n;
  const meanY = ys.reduce((a, b) => a + b, 0) / n;
  let num = 0;
  let den = 0;
  for (let i = 0; i < n; i++) {
    num += (xs[i] - meanX) * (ys[i] - meanY);
    den += (xs[i] - meanX) ** 2;
  }
  return num / den;
}
