"use client";

import { useState } from "react";
import CountryPicker from "./CountryPicker";
import CaseCharts from "./CasesChart";
import SIRChart from "./OutcomesChart";
import SIRModelChart from "./SIRModelChart";
import PolicyChart from "./PolicyChart";

type View = "cases" | "outcomes" | "sir" | "policy";

export default function Dashboard() {
  const [selected, setSelected] = useState("USA");
  const [view, setView] = useState<View>("cases");

  return (
    <div>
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
      </div>

      {view === "cases" && <CaseCharts selected={selected} />}
      {view === "outcomes" && <SIRChart selected={selected} />}
      {view === "sir" && <SIRModelChart selected={selected} />}
      {view === "policy" && <PolicyChart selected={selected} />}
    </div>
  );
}
