import { test } from "node:test";
import assert from "node:assert/strict";
import {
  fields,
  stages,
  validate,
  payload,
  groupDigits,
} from "../src/pages/calculator.ts";

test("all ten fields appear once before review", () => {
  const keys = stages.flatMap((s) => s.fields);
  assert.equal(keys.length, 10);
  assert.deepEqual(keys.sort(), Object.keys(fields).sort());
});
test("required values, whole pounds and optional zero defaults", () => {
  const draft = {
    age: "36",
    annualIncome: "0",
    dependants: "",
    monthlyExpenses: "0",
    partnerAnnualIncome: "",
    mortgageBalance: "",
    otherDebts: "",
    existingLifeCover: "",
    savings: "",
    incomeReplacementYears: "8",
  };
  for (const [k, v] of Object.entries(draft)) assert.equal(validate(k, v), "");
  for (const k of [
    "age",
    "annualIncome",
    "monthlyExpenses",
    "incomeReplacementYears",
  ])
    assert.ok(validate(k, ""));
  for (const value of ["-1", "1.01", "1e4", "1,2"])
    assert.ok(validate("savings", value));
  assert.deepEqual(payload(draft), {
    age: 36,
    annualIncome: "0",
    dependants: 0,
    monthlyExpenses: "0",
    partnerAnnualIncome: "0",
    mortgageBalance: "0",
    otherDebts: "0",
    existingLifeCover: "0",
    savings: "0",
    incomeReplacementYears: 8,
  });
  assert.equal(groupDigits("1250000"), "1,250,000");
});
test("integer boundaries", () => {
  for (const [k, min, max] of [
    ["age", 18, 80],
    ["dependants", 0, 10],
    ["incomeReplacementYears", 1, 30],
  ]) {
    for (const n of [min, max]) assert.equal(validate(k, String(n)), "");
    for (const n of [min - 1, max + 1, min + 0.5])
      assert.ok(validate(k, String(n)));
  }
});
