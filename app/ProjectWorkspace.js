"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Download, FileText, HardHat, Package, Plus, Truck, Wallet, X } from "lucide-react";

const money = (value) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(value) || 0);
const today = () => new Date().toISOString().slice(0, 10);
const dateLabel = (value) => value ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`)) : "—";

export default function ProjectWorkspace({ project, data, onClose, onBilling, onAddMaterial, onAssignMaterial, onAddWorker, onLogWorker, onAddVehicle, onAddExpense, onExport }) {
  const [tab, setTab] = useState("Overview");
  const [showWorkerForm, setShowWorkerForm] = useState(false);
  const [loggingWorker, setLoggingWorker] = useState(null);
  const [showVehicleForm, setShowVehicleForm] = useState(false);
  const [showExpenseForm, setShowExpenseForm] = useState(false);
  const materials = useMemo(() => new Map((data.materials || []).map((item) => [item.id, item])), [data.materials]);
  const materialEntries = (data.transactions || []).filter((item) => item.project === project.name && ["purchase", "issue"].includes(item.type)).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const assignedMaterials = (data.projectMaterials || []).filter((item) => item.projectId === project.id);
  const expenses = (data.transactions || []).filter((item) => item.project === project.name && item.type === "expense").sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const workers = (data.projectWorkers || []).filter((item) => item.projectId === project.id);
  const workerLogs = (data.workerLogs || []).filter((item) => item.projectId === project.id);
  const vehicleLogs = (data.vehicleLogs || []).filter((item) => item.projectId === project.id).sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  const billed = (data.transactions || []).filter((item) => item.type === "billing" && item.project === project.name).reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const collected = (data.transactions || []).filter((item) => item.type === "collection" && item.project === project.name).reduce((sum, item) => sum + Number(item.amount || 0), 0);
  const nav = ["Overview", "Materials", "Workers", "Vehicles", "Expenses"];

  const submit = (handler, close) => (event) => {
    event.preventDefault();
    handler(project, new FormData(event.currentTarget));
    if (close) close();
    event.currentTarget.reset();
  };

  return <div className="project-workspace-scrim" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}><section className="project-workspace" role="dialog" aria-modal="true" aria-labelledby="project-workspace-title">
    <header className="project-workspace-header">
      <div><p>{project.id} · {project.type || "Project"}</p><h2 id="project-workspace-title">{project.name}</h2><small>{project.client || "No client assigned"} · {project.location || "Site location not set"}</small></div>
      <button className="icon-button" aria-label="Close project workspace" onClick={onClose}><X size={18}/></button>
    </header>
    <div className="project-workspace-actions">
      <button className="button-secondary" onClick={() => onExport("pdf", [project])}><Download size={15}/> Project PDF</button>
      <button className="button-secondary" onClick={() => onExport("docx", [project])}><FileText size={15}/> Project DOCX</button>
      <button className="button-primary" onClick={onBilling}><Plus size={15}/> Client bill</button>
    </div>
    <nav className="project-ledger-tabs" aria-label="Project ledgers">{nav.map((name) => <button key={name} className={tab === name ? "active" : ""} onClick={() => setTab(name)}>{name}</button>)}</nav>

    {tab === "Overview" && <div className="project-ledger-content">
      <div className="project-ledger-summary">
        <div><small>CONTRACT VALUE</small><b>{money(project.contract)}</b></div><div><small>BILLED TO DATE</small><b>{money(billed)}</b></div><div><small>COLLECTED</small><b>{money(collected)}</b></div><div><small>MATERIAL RECORDS</small><b>{materialEntries.length}</b></div>
      </div>
      <div className="project-ledger-cards"><button onClick={() => setTab("Materials")}><Package size={18}/><span><b>Materials</b><small>{materialEntries.length} receipt / use entries</small></span></button><button onClick={() => setTab("Workers")}><HardHat size={18}/><span><b>Workers</b><small>{workers.length} assigned · {workerLogs.reduce((sum, item) => sum + Number(item.days || 0), 0)} days recorded</small></span></button><button onClick={() => setTab("Vehicles")}><Truck size={18}/><span><b>Vehicles</b><small>{vehicleLogs.length} use records</small></span></button><button onClick={() => setTab("Expenses")}><Wallet size={18}/><span><b>Expenses</b><small>{expenses.length} project expenses</small></span></button></div>
      <p className="ledger-note"><CalendarDays size={15}/> This project workspace keeps resource and cost records together. Entries remain saved in this browser.</p>
    </div>}

    {tab === "Materials" && <div className="project-ledger-content">
      <div className="ledger-section-head"><div><h3>Project materials</h3><p>Record deliveries or site-use quantities against this project. Use entries do not reduce receipt totals.</p></div></div>
      <form className="ledger-entry-form ledger-assign-form" onSubmit={submit(onAssignMaterial)}>
        <label>Assign from material register<select name="materialId" required defaultValue="">{data.materials.filter((item) => !assignedMaterials.some((assigned) => assigned.materialId === item.id)).length === 0 ? <option value="">All materials assigned</option> : <><option value="" disabled>Select a material</option>{data.materials.filter((item) => !assignedMaterials.some((assigned) => assigned.materialId === item.id)).map((item) => <option key={item.id} value={item.id}>{item.name} · {item.unit}</option>)}</>}</select></label>
        <button className="button-primary" type="submit" disabled={!data.materials.some((item) => !assignedMaterials.some((assigned) => assigned.materialId === item.id))}><Plus size={15}/> Add material</button>
      </form>
      <div className="project-material-picks">{assignedMaterials.length ? assignedMaterials.map((assigned) => { const material = materials.get(assigned.materialId); return <span key={assigned.id}><Package size={13}/>{material?.name || "Material"}<small>{material?.unit || "units"}</small></span>; }) : <p className="ledger-empty">Choose materials for this project above. You can record quantities as receipts or site use below.</p>}</div>
      <form className="ledger-entry-form" onSubmit={submit(onAddMaterial)}>
        <label>Entry type<select name="type"><option value="issue">Site material use</option><option value="purchase">Material receipt</option></select></label>
        <label>Material<select name="materialId" required>{data.materials.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.unit}</option>)}</select></label>
        <label>Date<input name="date" type="date" defaultValue={today()} required/></label>
        <label>Quantity<input name="quantity" type="number" min="0.01" step="any" placeholder="0" required/></label>
        <label>Amount (₹)<input name="amount" type="number" min="0" step="any" placeholder="Optional"/></label>
        <label className="ledger-wide">Note / reference<input name="note" placeholder="Delivery, work area, or reference"/></label>
        <button className="button-primary" type="submit"><Plus size={15}/> Record material</button>
      </form>
      <div className="ledger-record-list">{materialEntries.length ? materialEntries.map((entry) => <article className="ledger-record" key={entry.id}><span className="ledger-record-icon"><Package size={16}/></span><div><b>{entry.type === "purchase" ? "Material receipt" : "Site material use"} · {materials.get(entry.materialId)?.name || "Material"}</b><small>{dateLabel(entry.date)} · {entry.note || entry.id}</small></div><strong>{Number(entry.quantity || 0).toLocaleString("en-IN")} {materials.get(entry.materialId)?.unit || "units"}</strong></article>) : <p className="ledger-empty">No material entries recorded for this project yet.</p>}</div>
    </div>}

    {tab === "Workers" && <div className="project-ledger-content">
      <div className="ledger-section-head"><div><h3>Project workers</h3><p>Assign a worker now; add their workdays later as attendance is recorded.</p></div><button className="button-primary" onClick={() => setShowWorkerForm(!showWorkerForm)}><Plus size={15}/> Add worker</button></div>
      {showWorkerForm && <form className="ledger-entry-form" onSubmit={submit(onAddWorker, () => setShowWorkerForm(false))}><label>Worker name<input name="name" placeholder="Full name" required/></label><label>Role / trade<input name="role" placeholder="Mason, carpenter…"/></label><label>Daily rate (₹)<input name="ratePerDay" type="number" min="0" step="any" placeholder="0"/></label><button className="button-primary" type="submit">Add to project</button></form>}
      <div className="ledger-record-list">{workers.length ? workers.map((worker) => { const logs = workerLogs.filter((item) => item.workerId === worker.id); const days = logs.reduce((sum, item) => sum + Number(item.days || 0), 0); const cost = logs.reduce((sum, item) => sum + Number(item.amount || 0), 0); return <article className="ledger-record ledger-worker" key={worker.id}><span className="ledger-record-icon"><HardHat size={16}/></span><div><b>{worker.name}</b><small>{worker.role || "Worker"} · {days.toLocaleString("en-IN")} days · {money(cost)} recorded</small></div><button className="button-secondary" onClick={() => setLoggingWorker(worker)}>Add working days</button></article>; }) : <p className="ledger-empty">No workers assigned to this project yet.</p>}</div>
      {loggingWorker && <form className="ledger-entry-form ledger-followup-form" onSubmit={submit(onLogWorker, () => setLoggingWorker(null))}><input type="hidden" name="workerId" value={loggingWorker.id}/><label>Worker<input value={loggingWorker.name} readOnly/></label><label>Date<input name="date" type="date" defaultValue={today()} required/></label><label>Working days<input name="days" type="number" min="0.01" step="any" placeholder="1" required/></label><label>Rate per day (₹)<input name="ratePerDay" type="number" min="0" step="any" defaultValue={loggingWorker.ratePerDay || 0}/></label><label>Note<input name="note" placeholder="Optional work details"/></label><button className="button-primary" type="submit">Save workdays</button></form>}
    </div>}

    {tab === "Vehicles" && <div className="project-ledger-content">
      <div className="ledger-section-head"><div><h3>Vehicles and equipment</h3><p>Record site days and rental or operating costs for each vehicle.</p></div><button className="button-primary" onClick={() => setShowVehicleForm(!showVehicleForm)}><Plus size={15}/> Add vehicle record</button></div>
      {showVehicleForm && <form className="ledger-entry-form" onSubmit={submit(onAddVehicle, () => setShowVehicleForm(false))}><label>Vehicle / equipment<input name="vehicle" placeholder="Excavator, tipper truck…" required/></label><label>Registration / ID<input name="registration" placeholder="Optional"/></label><label>Date<input name="date" type="date" defaultValue={today()} required/></label><label>Working days<input name="days" type="number" min="0.01" step="any" placeholder="1" required/></label><label>Rate per day (₹)<input name="ratePerDay" type="number" min="0" step="any" placeholder="0"/></label><label>Note<input name="note" placeholder="Optional details"/></label><button className="button-primary" type="submit">Save vehicle use</button></form>}
      <div className="ledger-record-list">{vehicleLogs.length ? vehicleLogs.map((item) => <article className="ledger-record" key={item.id}><span className="ledger-record-icon"><Truck size={16}/></span><div><b>{item.vehicle}{item.registration ? ` · ${item.registration}` : ""}</b><small>{dateLabel(item.date)} · {Number(item.days || 0)} days · {item.note || "Vehicle use"}</small></div><strong>{money(item.amount)}</strong></article>) : <p className="ledger-empty">No vehicle records entered for this project yet.</p>}</div>
    </div>}

    {tab === "Expenses" && <div className="project-ledger-content">
      <div className="ledger-section-head"><div><h3>Project expenses</h3><p>Keep direct site expenses linked to this project for the ledger export.</p></div><button className="button-primary" onClick={() => setShowExpenseForm(!showExpenseForm)}><Plus size={15}/> Add expense</button></div>
      {showExpenseForm && <form className="ledger-entry-form" onSubmit={submit(onAddExpense, () => setShowExpenseForm(false))}><label>Payee / category<input name="entity" placeholder="Fuel, permits, site supplies…" required/></label><label>Date<input name="date" type="date" defaultValue={today()} required/></label><label>Amount (₹)<input name="amount" type="number" min="0.01" step="any" placeholder="0" required/></label><label className="ledger-wide">Note / reference<input name="note" placeholder="Receipt or invoice reference"/></label><button className="button-primary" type="submit">Save expense</button></form>}
      <div className="ledger-record-list">{expenses.length ? expenses.map((item) => <article className="ledger-record" key={item.id}><span className="ledger-record-icon"><Wallet size={16}/></span><div><b>{item.entity}</b><small>{dateLabel(item.date)} · {item.note || item.id}</small></div><strong>{money(item.amount)}</strong></article>) : <p className="ledger-empty">No project expenses entered yet.</p>}</div>
    </div>}
  </section></div>;
}
