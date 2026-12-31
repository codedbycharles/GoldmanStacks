import type { CreateQuoteRequest } from "../types/quote";
export const stages = [
  {
    title: "Personal details",
    heading: "Let’s start with you.",
    hint: "Enter whole numbers. Leave dependants blank if you have none.",
    fields: ["age", "dependants"],
  },
  {
    title: "Income & expenses",
    heading: "Money comes in. Money goes out.",
    hint: "Enter whole pounds. Optional amounts default to £0.",
    fields: [
      "annualIncome",
      "incomeReplacementYears",
      "partnerAnnualIncome",
      "monthlyExpenses",
    ],
  },
  {
    title: "Assets & commitments",
    heading: "The numbers you’ve been avoiding.",
    hint: "All fields are optional. Enter whole pounds or leave blank for £0.",
    fields: ["mortgageBalance", "otherDebts", "savings", "existingLifeCover"],
  },
] as const;
export type Key = keyof CreateQuoteRequest;
export type Draft = Record<Key, string>;
type Field = {
  label: string;
  optional?: boolean;
  range?: [number, number];
  hint?: string;
};
export const fields: Record<Key, Field> = {
  age: { label: "Your age", range: [18, 80], hint: "18 to 80 years." },
  dependants: {
    label: "Number of dependants",
    optional: true,
    range: [0, 10],
    hint: "0 to 10 people who rely on you financially.",
  },
  annualIncome: { label: "Your annual income" },
  incomeReplacementYears: {
    label: "Years of income to replace",
    range: [1, 30],
    hint: "Choose 1 to 30 years.",
  },
  monthlyExpenses: { label: "Monthly household expenses" },
  partnerAnnualIncome: {
    label: "Partner’s annual income",
    optional: true,
    hint: "Recorded for context only. Not included in the calculation.",
  },
  mortgageBalance: { label: "Outstanding mortgage", optional: true },
  otherDebts: {
    label: "Other debts",
    optional: true,
    hint: "Exclude the mortgage above.",
  },
  savings: { label: "Savings", optional: true },
  existingLifeCover: { label: "Existing life cover", optional: true },
};
export function validate(name: Key, value: string) {
  const { optional, range } = fields[name];
  if (!value)
    return optional ? "" : "The paperwork is incomplete. Enter a value.";
  if (!/^\d+$/.test(value))
    return range
      ? "Enter a whole number."
      : "Enter whole pounds without a minus sign or decimal point.";
  if (
    range &&
    (+value < range[0] || +value > range[1] || !Number.isSafeInteger(+value))
  ) {
    if (name === "age")
      return "Our imaginary underwriters only accept ages 18 to 80.";
    return `Enter a whole number from ${range[0]} to ${range[1]}.`;
  }
  return "";
}
export function payload(form: Draft): CreateQuoteRequest {
  return {
    ...form,
    age: Number(form.age),
    dependants: Number(form.dependants),
    incomeReplacementYears: Number(form.incomeReplacementYears),
    partnerAnnualIncome: form.partnerAnnualIncome || "0",
    mortgageBalance: form.mortgageBalance || "0",
    otherDebts: form.otherDebts || "0",
    savings: form.savings || "0",
    existingLifeCover: form.existingLifeCover || "0",
  };
}
export function groupDigits(value: string) {
  return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}
