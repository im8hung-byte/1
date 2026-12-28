/** Statutory table. Not a pay run. Rates as published for 2026. */

export const STATUTE = {
  nisEmployee: 0.03,
  nisEmployer: 0.03,
  nisCeiling: 5_000_000,
  nhtEmployee: 0.02,
  nhtEmployer: 0.03,
  eduEmployee: 0.0225,
  eduEmployer: 0.035,
  heartEmployer: 0.03,
  heartMonthlyBill: 14_444,
  payeAllowance: 1_902_360,
  payeTop: 6_000_000,
  payeLow: 0.25,
  payeHigh: 0.3,
  allowanceFrom: "1 April 2026",
  allowanceUntil: "31 March 2027",
} as const;

export function annualPay(gross: number) {
  const pay = Math.max(0, gross);
  const nisBase = Math.min(pay, STATUTE.nisCeiling);
  const nisEmployee = nisBase * STATUTE.nisEmployee;
  const nisEmployer = nisBase * STATUTE.nisEmployer;
  const nhtEmployee = pay * STATUTE.nhtEmployee;
  const nhtEmployer = pay * STATUTE.nhtEmployer;
  const afterNis = Math.max(0, pay - nisEmployee);
  const eduEmployee = afterNis * STATUTE.eduEmployee;
  const eduEmployer = afterNis * STATUTE.eduEmployer;
  const heart = pay / 12 > STATUTE.heartMonthlyBill ? pay * STATUTE.heartEmployer : 0;
  const inBand = Math.max(0, Math.min(afterNis, STATUTE.payeTop) - STATUTE.payeAllowance);
  const above = Math.max(0, afterNis - STATUTE.payeTop);
  const paye = inBand * STATUTE.payeLow + above * STATUTE.payeHigh;
  const employee = nisEmployee + nhtEmployee + eduEmployee + paye;
  const employer = nisEmployer + nhtEmployer + eduEmployer + heart;
  return { nisEmployee, nisEmployer, nhtEmployee, nhtEmployer, eduEmployee, eduEmployer, heart, paye, employee, employer, takeHome: pay - employee, cost: pay + employer };
}
