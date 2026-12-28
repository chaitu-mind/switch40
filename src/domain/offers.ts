import type { Offer } from "./schema";

/** Amounts are in lakhs per annum (LPA) unless stated. */
export const TAX_ASSUMPTIONS = [
  "India new tax regime slabs (Budget 2025 structure), resident individual, salary income only.",
  "Standard deduction ₹75,000; section 87A rebate up to ₹12L taxable income with marginal relief.",
  "4% health and education cess; surcharge 10% above ₹50L and 15% above ₹1Cr (marginal relief on surcharge ignored).",
  "Employee PF is 12% of basic; basic is the percentage of fixed pay you enter. Professional tax ₹2,400 a year.",
  "Fixed pay is treated as gross salary. Variable pay, equity and joining bonus are excluded from monthly take-home.",
  "Verify against the offer letter and current tax law: this is an estimate, not a payroll figure.",
];

const SLABS: [upTo: number, rate: number][] = [
  [4, 0],
  [8, 0.05],
  [12, 0.1],
  [16, 0.15],
  [20, 0.2],
  [24, 0.25],
  [Infinity, 0.3],
];

export function incomeTax(grossSalary: number): number {
  const taxable = Math.max(0, grossSalary - 0.75);
  let tax = 0;
  let lower = 0;
  for (const [upTo, rate] of SLABS) {
    if (taxable > lower) tax += (Math.min(taxable, upTo) - lower) * rate;
    lower = upTo;
  }
  if (taxable <= 12) return 0;
  tax = Math.min(tax, taxable - 12); // marginal relief just above the rebate limit
  const surcharge = taxable > 100 ? 0.15 : taxable > 50 ? 0.1 : 0;
  return tax * (1 + surcharge) * 1.04;
}

export function summariseOffer(o: Offer, currentCtc: number) {
  const expectedVariable = (o.variable * o.variablePayoutPct) / 100;
  const annual = o.fixed + expectedVariable + o.equity;
  const employeePf = o.fixed * (o.basicPct / 100) * 0.12;
  const tax = incomeTax(o.fixed);
  const takeHomeAnnual = Math.max(0, o.fixed - tax - employeePf - 0.024);
  return {
    headlineCtc: o.fixed + o.variable + o.equity,
    annual,
    firstYear: annual + o.joiningBonus,
    monthlyGross: o.fixed / 12,
    monthlyTakeHome: takeHomeAnnual / 12,
    annualTax: tax,
    hikePct: currentCtc > 0 ? ((annual - currentCtc) / currentCtc) * 100 : null,
  };
}
