import { parse } from "csv-parse/sync";
import { readFileSync } from "fs";
import path from "path";

export type Columns = {
  iso_alpha_3: string;
  date: string;
  confirmed: string;
  deaths: string;
  recovered: string;
  population: string;
  stringency_index: string;
  country_name: string;
};

export function toNumberOrNull(value: string): number | null {
  if (value === "") return null;
  return Number(value);
}

let cache: Columns[] | null = null;

export function loadRows(): Columns[] {
  if (!cache) {
    const file = readFileSync(
      path.join(process.cwd(), "data", "clean_nine.csv"),
      "utf-8",
    );
    cache = parse(file, { columns: true, skip_empty_lines: true }) as Columns[];
  }
  return cache;
}

const DISPLAY_NAMES: Record<string, string> = {
  USA: "America",
  GBR: "England",
  KOR: "South Korea",
  RUS: "Russia",
};

export function displayName(code: string, fallback: string): string {
  return DISPLAY_NAMES[code] ?? fallback;
}
