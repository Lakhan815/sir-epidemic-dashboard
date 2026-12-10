"use client";

import { useState } from "react";
import CountryPicker from "./CountryPicker";
import CaseCharts from "./CasesChart";
import SIRChart from "./OutcomesChart";
import SIRModelChart from "./SIRModelChart";
import PolicyChart from "./PolicyChart";
import RollingChart from "./RollingChart";

type View = "cases" | "outcomes" | "sir" | "policy" | "rolling";

export default function Dashboard() {
  const [selected, setSelected] = useState("USA");
  const [view, setView] = useState<View>("cases");

  return (
    <div>
      {view === "cases" && (
        <main>
          <h2 className="font-bold">Our Goal</h2>
          <p>
            We want to make it easy for anyone to understand how COVID-19 spread
            in nine countries. We find that through the
            <b> S</b>(Susceptible)/<b>I</b>(Infected)/<b>R</b>(Recovered) index,
            which shows the rate at which disease spreads in any of the
            countries. We also investigate if polciies do affect the rate at
            which disease spreads.
          </p>
          <br />
        </main>
      )}
      <CountryPicker selected={selected} onChange={setSelected} />

      <div>
        <button
          onClick={() => setView("cases")}
          style={{
            fontWeight: view === "cases" ? "bold" : "normal",
            border: "2px solid #ffffff",
            margin: "5px",
            padding: "2px",
          }}
        >
          Confirmed cases
        </button>
        <button
          onClick={() => setView("outcomes")}
          style={{
            fontWeight: view === "outcomes" ? "bold" : "normal",
            border: "2px solid #ffffff",
            margin: "5px",
            padding: "2px",
          }}
        >
          Recoveries/Deaths
        </button>
        <button
          onClick={() => setView("sir")}
          style={{
            fontWeight: view === "sir" ? "bold" : "normal",
            border: "2px solid #ffffff",
            margin: "5px",
            padding: "2px",
          }}
        >
          SIR model
        </button>
        <button
          onClick={() => setView("policy")}
          style={{
            fontWeight: view === "policy" ? "bold" : "normal",
            border: "2px solid #ffffff",
            margin: "5px",
            padding: "2px",
          }}
        >
          Policy vs spread
        </button>
        <button
          onClick={() => setView("rolling")}
          style={{
            fontWeight: view === "rolling" ? "bold" : "normal",
            border: "2px solid #ffffff",
            margin: "5px",
            padding: "2px",
          }}
        >
          Rolling SIR
        </button>
      </div>

      {view === "cases" && <CaseCharts selected={selected} />}
      {view === "outcomes" && <SIRChart selected={selected} />}
      {view === "sir" && <SIRModelChart selected={selected} />}
      {view === "policy" && <PolicyChart selected={selected} />}
      {view === "rolling" && <RollingChart selected={selected} />}
    </div>
  );
}
