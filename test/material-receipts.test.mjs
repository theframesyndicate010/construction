import test from "node:test";
import assert from "node:assert/strict";
import { sumReceivedQuantities } from "../app/material-receipts.mjs";

test("received quantities total delivery entries and ignore site-use records", () => {
  const materials = [{ id: "MAT-001" }, { id: "MAT-002" }, { id: "MAT-003" }];
  const transactions = [
    { type: "purchase", materialId: "MAT-001", quantity: 80 },
    { type: "issue", materialId: "MAT-001", quantity: 999 },
    { type: "purchase", materialId: "MAT-001", quantity: 25 },
    { type: "purchase", materialId: "MAT-002", quantity: 500 },
    { type: "expense", materialId: "MAT-001", quantity: 400 },
  ];

  assert.deepEqual(sumReceivedQuantities(materials, transactions), {
    "MAT-001": 105,
    "MAT-002": 500,
    "MAT-003": 0,
  });
});

test("invalid and non-positive receipt quantities do not inflate totals", () => {
  const materials = [{ id: "MAT-001" }];
  const transactions = [
    { type: "purchase", materialId: "MAT-001", quantity: -8 },
    { type: "purchase", materialId: "MAT-001", quantity: "not a number" },
    { type: "purchase", materialId: "MAT-404", quantity: 100 },
  ];

  assert.deepEqual(sumReceivedQuantities(materials, transactions), { "MAT-001": 0 });
});
