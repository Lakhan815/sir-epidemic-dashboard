"use client";
import { useState, useEffect, useMemo } from "react";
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
import { simulateSIR } from "@/lib/sir";

ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend,
);

type CountryInfo = {
  country: string;
  population: number | null;
  growthRate: number | null;
};

type Props = {
  selected: string;
};

const DEFAULT_BETA = 0.3;
const GAMMA = 0.1;
const DAYS = 365;

const formatPeople = (n: number) => Math.round(n).toLocaleString();

export default function SIRModelChart({ selected }: Props) {
  const [info, setInfo] = useState<CountryInfo | null>(null);
  const [day, setDay] = useState(0);

  useEffect(() => {
    fetch(`/api/country/${selected}`)
      .then((res) => res.json())
      .then((result: CountryInfo) => setInfo(result));
  }, [selected]);

  const beta =
    info && info.growthRate !== null ? info.growthRate + GAMMA : DEFAULT_BETA;

  const points = useMemo(() => {
    if (!info || !info.population) return null;
    return simulateSIR({
      beta,
      gamma: GAMMA,
      population: info.population,
      initialInfected: 1,
      days: DAYS,
    });
  }, [info, beta]);

  if (info === null) {
    return <p>Loading...</p>;
  }

  if (points === null || !info.population) {
    return <p>No population data for {info.country}.</p>;
  }

  const population = info.population;
  const asPercent = (n: number) => (n / population) * 100;
  const current = points[day];
  const markDay = (ctx: { dataIndex: number }) =>
    ctx.dataIndex === day ? 6 : 0;
  const pointStyle = {
    pointRadius: markDay,
    pointHitRadius: markDay,
    pointHoverRadius: 8,
  };

  return (
    <>
      <p>
        Simulated, not real case counts. Fitted β = {beta.toFixed(3)}, γ ={" "}
        {GAMMA}, R₀ = {(beta / GAMMA).toFixed(1)}
      </p>
      <Line
        data={{
          labels: points.map((p) => p.day),
          datasets: [
            {
              label: "Susceptible",
              data: points.map((p) => asPercent(p.S)),
              borderColor: "#60a5fa",
              backgroundColor: "#60a5fa",
              borderWidth: 2,
              ...pointStyle,
            },
            {
              label: "Infected",
              data: points.map((p) => asPercent(p.I)),
              borderColor: "#f87171",
              backgroundColor: "#f87171",
              borderWidth: 2,
              ...pointStyle,
            },
            {
              label: "Recovered",
              data: points.map((p) => asPercent(p.R)),
              borderColor: "#4ade80",
              backgroundColor: "#4ade80",
              borderWidth: 2,
              ...pointStyle,
            },
          ],
        }}
        options={{
          plugins: {
            tooltip: {
              callbacks: {
                title: (items) => `Day ${items[0].label}`,
                label: (ctx) => {
                  const percent = Number(ctx.parsed.y);
                  const people = (percent / 100) * population;
                  return `${ctx.dataset.label}: ${formatPeople(people)} (${percent.toFixed(2)}% chance)`;
                },
              },
            },
          },
          scales: {
            x: {
              title: { display: true, text: "Days since first case" },
              ticks: { maxTicksLimit: 12 },
            },
            y: {
              title: { display: true, text: "% of population" },
            },
          },
        }}
      />
      <div style={{ marginTop: "12px" }}>
        <label>
          Day {day}
          <input
            type="range"
            min={0}
            max={DAYS}
            value={day}
            onChange={(e) => setDay(Number(e.target.value))}
            style={{ width: "100%" }}
          />
        </label>
        <p data-testid="sir-readout">
          Susceptible: {formatPeople(current.S)} · Infected:{" "}
          {formatPeople(current.I)} · Recovered: {formatPeople(current.R)}
        </p>
      </div>
    </>
  );
}
