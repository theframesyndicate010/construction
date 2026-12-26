import test from "node:test";
import assert from "node:assert/strict";
import { buildProjectLedger, buildWorkspaceLedgers } from "../app/project-ledger.mjs";

const project = { id: "BW-1", name: "Site A", contract: 100000 };
const data = {
  materials: [{ id: "MAT-1", name: "Cement", unit: "Bags" }],
  transactions: [
    { id: "PUR-1", type: "purchase", project: "Site A", materialId: "MAT-1", date: "2026-01-02", quantity: 20, amount: 10000 },
    { id: "ISS-1", type: "issue", project: "Site A", materialId: "MAT-1", date: "2026-01-03", quantity: 6, amount: 0 },
    { id: "EXP-1", type: "expense", project: "Site A", date: "2026-01-04", entity: "Site permits", note: "RCPT-004", amount: 500 },
    { id: "BIL-1", type: "billing", project: "Site A", date: "2026-01-07", amount: 20000 },
    { id: "COL-1", type: "collection", project: "Site A", date: "2026-01-08", amount: 4000 },
    { id: "PAY-1", type: "supplierPayment", project: "Site A", date: "2026-01-09", amount: 1200 },
    { id: "PAY-2", type: "contractorPayment", project: "Site A", date: "2026-01-10", amount: 3000 },
    { id: "EXP-2", type: "expense", project: "Site B", amount: 700 },
  ],
  projectWorkers: [{ id: "WRK-1", projectId: "BW-1", name: "Rita Rai" }],
  workerLogs: [{ id: "DAY-1", projectId: "BW-1", workerId: "WRK-1", date: "2026-01-05", days: 2.5, amount: 2500 }],
  vehicleLogs: [{ id: "VEH-1", projectId: "BW-1", vehicle: "Tipper", date: "2026-01-06", days: 1, amount: 1800 }],
};

test("project ledger combines project-linked records and excludes other projects", () => {
  const ledger = buildProjectLedger(project, data);
  assert.equal(ledger.rows.length, 9);
  assert.deepEqual(ledger.totals, {
    materialReceipts: 10000,
    clientBillings: 20000,
    clientCollections: 4000,
    supplierPayments: 1200,
    contractorPayments: 3000,
    siteMaterialUse: 6,
    workerDays: 2.5,
    workerCost: 2500,
    vehicleDays: 1,
    vehicleCost: 1800,
    directExpenses: 500,
    recordedCosts: 14800,
  });
  assert.equal(ledger.rows.find((row) => row.type === "Worker days").description, "Rita Rai");
  assert.equal(ledger.rows.find((row) => row.type === "Project expense").description, "Site permits — RCPT-004");
});

test("workspace report builder returns only the requested project set", () => {
  assert.deepEqual(buildWorkspaceLedgers(data, [project]).map((ledger) => ledger.project.id), ["BW-1"]);
});
