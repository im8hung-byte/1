import { annualPay } from "@/lib/payroll";

/** National minimum wage from 1 July 2026. J$17,000 for 40 hours. An employed apprentice cannot be paid less. */
export const WAGE_WEEK = 17_000;
export const WAGE_HOURS = 40;
export const WAGE_HOUR = WAGE_WEEK / WAGE_HOURS;

/**
 * HEART/NSTA Expanded Apprenticeship, budget speech 20 March 2025.
 * Weekly stipend J$13,500–J$16,500, 10% kept as savings. Construction was named.
 * That stipend is below the July 2026 minimum, so it is not the wage charged.
 * A registered trainee credits the employer J$150 a week against the 3% HEART contribution.
 */
export const APPRENTICE = {
  programme: "HEART/NSTA formal apprenticeship",
  trade: "Carpentry on the Neueklasse bench",
  stipendLow: 13_500,
  stipendHigh: 16_500,
  stipendSaid: "20 March 2025",
  savings: 0.1,
  creditWeek: 150,
  years: "1 to 4",
  award: "NVQ-J",
  costToApprentice: 0,
  age: 17,
} as const;

const YEAR = WAGE_WEEK * 52;
const CREDIT_YEAR = APPRENTICE.creditWeek * 52;
const EMPLOYER = annualPay(YEAR).employer - CREDIT_YEAR;

/** Wage plus NIS, NHT, education tax and HEART, less the trainee credit, over 2,080 hours. */
export const HOUR_COST = (YEAR + EMPLOYER) / (WAGE_HOURS * 52);

export const BENCH_MINUTES = {
  SO: 162,
  GL: 240,
  DR: 276,
  SV: 204,
  UP: 90,
  FL: 162,
  RF: 162,
} as const;

export type BenchCode = keyof typeof BENCH_MINUTES;

export function labourFor(minutes: number) {
  return Math.round((minutes / 60) * HOUR_COST * 100) / 100;
}

export function labourOf(code: BenchCode) {
  return labourFor(BENCH_MINUTES[code]);
}

export const LABOUR_NOTE =
  `Labour is a HEART/NSTA carpentry apprentice employed on the bench. The wage is the national minimum from 1 July 2026, J$${WAGE_WEEK.toLocaleString("en-JM")} a week, because the 2025 apprenticeship stipend of J$${APPRENTICE.stipendLow.toLocaleString("en-JM")} to J$${APPRENTICE.stipendHigh.toLocaleString("en-JM")} is below that legal floor and is not used. A registered trainee reduces the employer's HEART contribution by J$${APPRENTICE.creditWeek} a week. The hour costs J$${HOUR_COST}. It is not a finished carpenter's rate. Training costs the apprentice nothing. The programme runs ${APPRENTICE.years} years and leads to ${APPRENTICE.award}.`;
