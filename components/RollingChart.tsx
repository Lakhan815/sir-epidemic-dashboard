"use client";
import { useState, useEffect } from "react";
import { Line } from "react-chartjs-2";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
} from "chart.js";
import type { rollingSIR } from "@/lib/rolling";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

type Data = ReturnType<typeof rollingSIR> & {
  dates: string[];
  policies: { key: string; smooth: (number | null)[] }[];
};

const line = (label: string, data: (number | null)[], color: string) => ({
  label,
  data,
  borderColor: color,
  backgroundColor: color,
  borderWidth: 1.5,
  pointRadius: 0,
});
const x = { ticks: { maxTicksLimit: 10 } };

export default function RollingChart({ selected }: { selected: string }) {
  const [result, setResult] = useState<{ code: string; data: Data } | null>(
    null,
  );

  useEffect(() => {
    fetch(`/api/rolling/${selected}`)
      .then((res) => res.json())
      .then((data: Data) => setResult({ code: selected, data }));
  }, [selected]);

  if (result?.code !== selected) return <p>Fitting the 14-day windows...</p>;
  const { params, segments, dates, policies } = result.data;

  const parts = [
    ["S", "Susceptible", "#4169e1"],
    ["I", "Infected", "#ff8c00"],
    ["R", "Recovered", "#22c55e"],
  ] as const;

  return (
    <>
      <h3>Rolling 14-day SIR model</h3>
      {parts.map(([key, label, color]) => (
        <Line
          key={key}
          data={{
            labels: segments.map((p) => p.date),
            datasets: [
              {
                ...line(
                  label,
                  segments.map((p) => p[key]),
                  color,
                ),
                segment: {
                  borderColor: (c) =>
                    c.p0DataIndex % 14 === 13 ? "transparent" : undefined,
                },
              },
            ],
          }}
          options={{ scales: { x } }}
        />
      ))}

      <h3>SIR parameters by window start date</h3>
      <Line
        data={{
          labels: params.map((p) => p.date),
          datasets: [
            line(
              "Beta (β)",
              params.map((p) => p.beta),
              "#4169e1",
            ),
            line(
              "Gamma (γ)",
              params.map((p) => p.gamma),
              "#ff8c00",
            ),
            {
              ...line(
                "R₀",
                params.map((p) => p.r0),
                "#22c55e",
              ),
              borderDash: [5, 5],
              yAxisID: "y1",
            },
          ],
        }}
        options={{
          scales: {
            x,
            y1: {
              position: "right",
              min: 0,
              max: 10,
              grid: { drawOnChartArea: false },
            },
          },
        }}
      />

      <h3>Policy indices (60-day rolling average)</h3>
      <Line
        data={{
          labels: dates,
          datasets: policies.map((p, i) =>
            line(
              p.key.replaceAll("_", " "),
              p.smooth,
              ["#4169e1", "#ff8c00", "#22c55e", "#ef4444"][i],
            ),
          ),
        }}
        options={{ scales: { x, y: { min: 0, max: 100 } } }}
      />
    </>
  );
}
