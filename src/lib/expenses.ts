import { annualPay } from "@/lib/payroll";

/** BOJ average selling rate, 24 December 2026. */
export const USD_JMD = 158.7911;

const WEEKS = 52 / 12;

export type Wage = {
  role: string;
  week: number;
  month: number;
  statutory: number;
  note: string;
};

export type ExpenseLine = {
  name: string;
  month: number;
  note: string;
};

function wage(role: string, week: number, note: string): Wage {
  const year = week * 52;
  const pay = annualPay(year);
  return {
    role,
    week,
    month: Math.round(year / 12),
    statutory: Math.round(pay.employer / 12),
    note,
  };
}

export const WAGES: Wage[] = [
  wage("Founder", 30_000, "A draw, not a signed salary. Above the J$17,000 weekly minimum in force from 1 July 2026. No PAYE: the year is under the J$1,902,360 threshold."),
  wage("Bench", 25_000, "A shop wage for the second pair of hands. The statutory floor is J$17,000 a week. This is not a published trade rate."),
];

export const YARD: ExpenseLine = {
  name: "Yard",
  month: Math.round((400 * 12 * USD_JMD) / 12),
  note: "400 sq ft at US$12 a square foot a year, the low end of the small-shop range David Dixon gave the Gleaner on 30 May 2025. Not a lease. Converted at the BOJ selling rate of 24 December 2026.",
};

export const POWER: ExpenseLine = {
  name: "Power",
  month: Math.round(400 * 38.79),
  note: "400 kWh allowed for the month. Not a meter reading. Business electricity was J$38.79 a kWh in March 2026, taxes included.",
};

export const CARRY = 12_000;

export function monthExpenses() {
  const wages = WAGES.reduce((sum, item) => sum + item.month, 0);
  const statutory = WAGES.reduce((sum, item) => sum + item.statutory, 0);
  const total = wages + statutory + YARD.month + POWER.month;
  return { wages, statutory, yard: YARD.month, power: POWER.month, total, weekly: Math.round((total * 12) / 52) };
}

export function solidsToCover(contribution: number) {
  if (contribution <= 0) return 0;
  return Math.ceil(monthExpenses().total / contribution);
}

export const MONTH_CENTS = monthExpenses().total * 100;
