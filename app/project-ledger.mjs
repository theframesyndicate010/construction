const TYPE_LABELS = {
  purchase: "Material receipt",
  issue: "Site material use",
  expense: "Project expense",
  billing: "Client billing",
  collection: "Client collection",
  supplierPayment: "Supplier payment",
  contractorPayment: "Contractor payment",
};

const numeric = (value) => {
  const result = Number(value);
  return Number.isFinite(result) ? result : 0;
};

export function buildProjectLedger(project, data) {
  const materials = new Map((data.materials || []).map((item) => [item.id, item]));
  const rows = [];

  for (const transaction of data.transactions || []) {
    if (transaction.project !== project.name) continue;
    if (!["purchase", "issue", "expense", "billing", "collection", "supplierPayment", "contractorPayment"].includes(transaction.type)) continue;
    const material = materials.get(transaction.materialId);
    const description = material
      ? `${material.name}${transaction.type === "purchase" && transaction.entity ? ` · ${transaction.entity}` : ""}${transaction.note ? ` — ${transaction.note}` : ""}`
      : `${transaction.entity || TYPE_LABELS[transaction.type]}${transaction.note ? ` — ${transaction.note}` : ""}`;
    rows.push({
      date: transaction.date || "",
      type: TYPE_LABELS[transaction.type] || transaction.type,
      reference: transaction.id || "",
      description,
      quantity: ["purchase", "issue"].includes(transaction.type) ? numeric(transaction.quantity) : null,
      unit: material?.unit || "",
      amount: numeric(transaction.amount),
      source: "transaction",
    });
  }

  const assignedWorkers = new Map((data.projectWorkers || [])
    .filter((worker) => worker.projectId === project.id)
    .map((worker) => [worker.id, worker]));

  for (const log of data.workerLogs || []) {
    if (log.projectId !== project.id) continue;
    const worker = assignedWorkers.get(log.workerId);
    const name = worker?.name || log.workerName || "Worker";
    rows.push({
      date: log.date || "",
      type: "Worker days",
      reference: log.id || "",
      description: `${name}${log.note ? ` — ${log.note}` : ""}`,
      quantity: numeric(log.days),
      unit: "days",
      amount: numeric(log.amount),
      source: "worker",
    });
  }

  for (const log of data.vehicleLogs || []) {
    if (log.projectId !== project.id) continue;
    rows.push({
      date: log.date || "",
      type: "Vehicle use",
      reference: log.id || "",
      description: `${log.vehicle || "Vehicle"}${log.registration ? ` · ${log.registration}` : ""}${log.note ? ` — ${log.note}` : ""}`,
      quantity: numeric(log.days),
      unit: "days",
      amount: numeric(log.amount),
      source: "vehicle",
    });
  }

  rows.sort((a, b) => a.date.localeCompare(b.date) || a.type.localeCompare(b.type));

  const totals = {
    materialReceipts: sum(rows.filter((row) => row.type === "Material receipt"), "amount"),
    clientBillings: sum(rows.filter((row) => row.type === "Client billing"), "amount"),
    clientCollections: sum(rows.filter((row) => row.type === "Client collection"), "amount"),
    supplierPayments: sum(rows.filter((row) => row.type === "Supplier payment"), "amount"),
    contractorPayments: sum(rows.filter((row) => row.type === "Contractor payment"), "amount"),
    siteMaterialUse: sum(rows.filter((row) => row.type === "Site material use"), "quantity"),
    workerDays: sum(rows.filter((row) => row.type === "Worker days"), "quantity"),
    workerCost: sum(rows.filter((row) => row.type === "Worker days"), "amount"),
    vehicleDays: sum(rows.filter((row) => row.type === "Vehicle use"), "quantity"),
    vehicleCost: sum(rows.filter((row) => row.type === "Vehicle use"), "amount"),
    directExpenses: sum(rows.filter((row) => row.type === "Project expense"), "amount"),
  };
  totals.recordedCosts = totals.materialReceipts + totals.workerCost + totals.vehicleCost + totals.directExpenses;

  return { project, rows, totals };
}

export function buildWorkspaceLedgers(data, projects = data.projects || []) {
  return projects.map((project) => buildProjectLedger(project, data));
}

function sum(rows, key) {
  return rows.reduce((total, row) => total + numeric(row[key]), 0);
}
