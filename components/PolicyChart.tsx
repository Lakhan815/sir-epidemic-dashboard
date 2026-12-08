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

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

type Correlation = { lag: number; r: number | null; n: number };

type PolicyData = {
  country: string;
  points: { date: string; stringency: number | null; beta: number | null }[];
  correlations: Correlation[];
};

type SummaryRow = {
  code: string;
  name: string;
  correlations: Correlation[];
};

type Props = {
  selected: string;
};

function describe(r: number | null) {
  if (r === null) return "not enough data";
  if (r <= -0.2)
    return "stricter policy tended to be followed by slower spread";
  if (r >= 0.2) return "stricter policy tended to go with faster spread";
  return "no clear relationship";
}

const fmt = (r: number | null) => (r === null ? "–" : r.toFixed(2));

export default function PolicyChart({ selected }: Props) {
  const [data, setData] = useState<PolicyData | null>(null);
  const [summary, setSummary] = useState<SummaryRow[]>([]);

  useEffect(() => {
    fetch(`/api/policy/${selected}`)
      .then((res) => res.json())
      .then((result: PolicyData) => setData(result));
  }, [selected]);

  useEffect(() => {
    fetch("/api/policy-summary")
      .then((res) => res.json())
      .then((result: SummaryRow[]) => setSummary(result));
  }, []);

  if (data === null) {
    return <p>Loading...</p>;
  }

  const lags = data.correlations.map((c) => c.lag);
  const average = lags.map((_, i) => {
    const values = summary
      .map((s) => s.correlations[i]?.r)
      .filter((v): v is number => v !== null && v !== undefined);
    return values.length
      ? values.reduce((a, b) => a + b, 0) / values.length
      : null;
  });

  return (
    <>
      <p>
        Real data, not a simulation. Spread rate (β) is estimated from how fast
        new cases were growing, using γ = 0.1. Policy is the government
        stringency index (0 to 100).
      </p>

      <Line
        data={{
          labels: data.points.map((p) => p.date),
          datasets: [
            {
              label: "Estimated spread rate β",
              data: data.points.map((p) => p.beta),
              borderColor: "#f87171",
              backgroundColor: "#f87171",
              borderWidth: 2,
              pointRadius: 0,
              yAxisID: "y",
            },
            {
              label: "Stringency index",
              data: data.points.map((p) => p.stringency),
              borderColor: "#60a5fa",
              backgroundColor: "#60a5fa",
              borderWidth: 2,
              pointRadius: 0,
              yAxisID: "y1",
            },
          ],
        }}
        options={{
          scales: {
            x: { ticks: { maxTicksLimit: 10 } },
            y: { title: { display: true, text: "Spread rate β" } },
            y1: {
              position: "right",
              min: 0,
              max: 100,
              title: { display: true, text: "Stringency (0-100)" },
              grid: { drawOnChartArea: false },
            },
          },
        }}
      />

      <h3 style={{ marginTop: "16px" }}>{data.country}</h3>
      <ul data-testid="policy-correlations">
        {data.correlations.map((c) => (
          <li key={c.lag}>
            {c.lag === 0 ? "Same day" : `Policy ${c.lag} days earlier`}: r ={" "}
            {fmt(c.r)} ({describe(c.r)})
          </li>
        ))}
      </ul>

      <h3 style={{ marginTop: "16px" }}>All nine countries</h3>
      <table
        data-testid="policy-summary"
        style={{ borderCollapse: "collapse" }}
      >
        <thead>
          <tr>
            <th style={{ textAlign: "left", padding: "2px 12px 2px 0" }}>
              Country
            </th>
            {lags.map((lag) => (
              <th key={lag} style={{ padding: "2px 12px" }}>
                {lag === 0 ? "Same day" : `Spread ${lag} days after`}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {summary.map((s) => (
            <tr
              key={s.code}
              style={{ fontWeight: s.code === selected ? "bold" : "normal" }}
            >
              <td style={{ padding: "2px 12px 2px 0" }}>{s.name}</td>
              {s.correlations.map((c) => (
                <td key={c.lag} style={{ textAlign: "center" }}>
                  {fmt(c.r)}
                </td>
              ))}
            </tr>
          ))}
          <tr style={{ borderTop: "1px solid #888" }}>
            <td style={{ padding: "2px 12px 2px 0" }}>Average</td>
            {average.map((a, i) => (
              <td key={i} style={{ textAlign: "center" }}>
                {fmt(a)}
              </td>
            ))}
          </tr>
        </tbody>
      </table>
      <p style={{ marginTop: "12px" }}>
        How to read this: r goes from −1 to +1. Negative r means policy was
        stricter so spread was slower, positive is the opposite. (Pearson r
        model was used to find the r with x as the Stringency and y is β)
      </p>
    </>
  );
}
