"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Activity, Archive, ArrowDownLeft, ArrowDownToLine, ArrowRight, ArrowUpRight, BarChart3, Bell, Boxes,
  BriefcaseBusiness, Building2, CalendarDays, Check, ChevronDown, ChevronLeft, ChevronRight, CircleDollarSign,
  ClipboardList, Clock3, Download, FileBarChart, FileText, HardHat, Home, Menu, Package, Plus, Search,
  Settings, ShieldCheck, ShoppingCart, SlidersHorizontal, Truck, Users, Wallet, Wrench, X, Upload, RotateCcw,
} from "lucide-react";
import { sumReceivedQuantities } from "./material-receipts.mjs";
import ProjectWorkspace from "./ProjectWorkspace.js";

const STORE_KEY = "buildwell-fielddesk-v1";
const seed = {
  projects: [
    { id: "BW-2418", name: "Boudha Family Residence", type: "Residential", client: "Maya Shrestha", manager: "Ravi Karki", location: "Boudha, Kathmandu", start: "2026-08-05", end: "2027-02-28", contract: 4850000, budget: 3690000, status: "In progress", progress: 62 },
    { id: "BW-2417", name: "Lalitpur Studio & Cafe", type: "Commercial", client: "Aarav Joshi", manager: "Sita Rai", location: "Jhamsikhel, Lalitpur", start: "2026-09-12", end: "2027-01-30", contract: 2780000, budget: 2100000, status: "In progress", progress: 44 },
    { id: "BW-2416", name: "Pine View Extension", type: "Renovation", client: "Nima Gurung", manager: "Ravi Karki", location: "Budhanilkantha, Kathmandu", start: "2026-07-01", end: "2026-12-30", contract: 1630000, budget: 1290000, status: "Attention", progress: 83 },
    { id: "BW-2415", name: "Riverside Office Fit-out", type: "Interior", client: "Summit Partners", manager: "Anil Thapa", location: "Sanepa, Lalitpur", start: "2026-06-20", end: "2027-01-10", contract: 3520000, budget: 2750000, status: "In progress", progress: 71 },
    { id: "BW-2414", name: "Kirtipur Courtyard Home", type: "Residential", client: "Kabita Maharjan", manager: "Sita Rai", location: "Kirtipur, Kathmandu", start: "2026-03-15", end: "2026-11-20", contract: 3210000, budget: 2560000, status: "Completed", progress: 100 },
  ],
  materials: [
    { id: "MAT-001", name: "OPC Cement", category: "Cement", unit: "Bags", rate: 890, supplier: "Himalayan Build Mart" },
    { id: "MAT-002", name: "TMT Steel 12mm", category: "Steel", unit: "Kg", rate: 112, supplier: "Everest Steel Traders" },
    { id: "MAT-003", name: "River Sand", category: "Aggregates", unit: "Cu. ft.", rate: 52, supplier: "Bagmati Aggregates" },
    { id: "MAT-004", name: "Red Brick", category: "Masonry", unit: "Pcs", rate: 19, supplier: "Valley Brick Works" },
    { id: "MAT-005", name: "Electrical Conduit 20mm", category: "Electrical", unit: "Length", rate: 145, supplier: "Himalayan Build Mart" },
  ],
  clients: [
    { id: "CL-0082", name: "Maya Shrestha", company: "Private client", phone: "+977 9841 220 614", email: "maya.s@example.com", projects: 1, balance: 445000 },
    { id: "CL-0081", name: "Aarav Joshi", company: "Juniper Hospitality", phone: "+977 9803 147 225", email: "aarav@juniper.example", projects: 1, balance: 280000 },
    { id: "CL-0080", name: "Nima Gurung", company: "Private client", phone: "+977 9860 501 338", email: "nima.g@example.com", projects: 1, balance: 185000 },
    { id: "CL-0079", name: "Summit Partners", company: "Summit Partners Pvt. Ltd.", phone: "+977 01 554 2033", email: "accounts@summit.example", projects: 1, balance: 620000 },
  ],
  people: [
    { id: "EMP-014", name: "Ravi Karki", role: "Project Manager", type: "Team", project: "Boudha Family Residence" },
    { id: "EMP-011", name: "Sita Rai", role: "Site Engineer", type: "Team", project: "Lalitpur Studio & Cafe" },
    { id: "CON-031", name: "Milan Tamang", role: "Civil Contractor", type: "Contractor", project: "Boudha Family Residence" },
    { id: "SUP-021", name: "Himalayan Build Mart", role: "Materials Supplier", type: "Supplier", project: "All sites" },
  ],
  transactions: [
    { id: "PUR-0361", type: "purchase", date: "2026-12-16", entity: "Himalayan Build Mart", project: "Boudha Family Residence", materialId: "MAT-001", quantity: 80, amount: 71200, note: "Cement delivery" },
    { id: "ISS-0218", type: "issue", date: "2026-12-16", entity: "Milan Tamang", project: "Boudha Family Residence", materialId: "MAT-002", quantity: 240, amount: 26880, note: "Foundation reinforcement" },
    { id: "COL-0185", type: "collection", date: "2026-12-15", entity: "Maya Shrestha", project: "Boudha Family Residence", amount: 350000, mode: "Bank transfer", note: "Milestone 3" },
    { id: "BIL-0142", type: "billing", date: "2026-12-14", entity: "Summit Partners", project: "Riverside Office Fit-out", amount: 480000, note: "Running bill 04" },
    { id: "EXP-0551", type: "expense", date: "2026-12-14", entity: "Site labor", project: "Lalitpur Studio & Cafe", amount: 46500, note: "Weekly labor" },
    { id: "PUR-0360", type: "purchase", date: "2026-12-13", entity: "Everest Steel Traders", project: "Boudha Family Residence", materialId: "MAT-002", quantity: 500, amount: 56000, note: "Steel delivery" },
    { id: "PAY-0240", type: "contractorPayment", date: "2026-12-12", entity: "Milan Tamang", project: "Boudha Family Residence", amount: 190000, mode: "Bank transfer", note: "Phase 2 progress" },
    { id: "ISS-0217", type: "issue", date: "2026-12-11", entity: "Sita Rai", project: "Lalitpur Studio & Cafe", materialId: "MAT-001", quantity: 96, amount: 85440, note: "Ground floor slab" },
    { id: "COL-0184", type: "collection", date: "2026-12-10", entity: "Aarav Joshi", project: "Lalitpur Studio & Cafe", amount: 240000, mode: "UPI", note: "Progress payment" },
  ],
  projectWorkers: [],
  projectMaterials: [],
  workerLogs: [],
  vehicleLogs: [],
};

function normalizeWorkspaceData(incoming) {
  const merged = { ...seed, ...incoming };
  const materials = (merged.materials || seed.materials).map(({ opening, min, ...material }) => material);
  return {
    ...merged,
    materials,
    projectWorkers: Array.isArray(merged.projectWorkers) ? merged.projectWorkers : [],
    projectMaterials: Array.isArray(merged.projectMaterials) ? merged.projectMaterials : [],
    workerLogs: Array.isArray(merged.workerLogs) ? merged.workerLogs : [],
    vehicleLogs: Array.isArray(merged.vehicleLogs) ? merged.vehicleLogs : [],
  };
}

const money = (n) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(n) || 0);
const compactMoney = (n) => { const v = Number(n) || 0; return v >= 10000000 ? `₹${(v / 10000000).toFixed(2)}Cr` : v >= 100000 ? `₹${(v / 100000).toFixed(1)}L` : money(v); };
const dateLabel = (v) => v ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${v}T12:00:00`)) : "—";
const today = () => new Date().toISOString().slice(0, 10);
const typeLabel = (type) => ({ purchase: "Material receipt", issue: "Site material use", billing: "Client billing", collection: "Collection", supplierPayment: "Supplier payment", contractorPayment: "Contractor payment", expense: "Expense" }[type] || type);
const typeIcon = (type) => ({ purchase: ShoppingCart, issue: Package, billing: FileText, collection: ArrowDownLeft, supplierPayment: Truck, contractorPayment: HardHat, expense: CircleDollarSign }[type] || Activity);
function downloadFile(name, data, mime) {
  const blob = new Blob([data], { type: mime }); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href = url; a.download = name; a.click(); URL.revokeObjectURL(url);
}
function Brand() { return <div className="app-brand"><span className="brand-symbol"><Building2 size={19}/></span><span className="brand-words"><b>BUILDWELL</b><small>FIELD DESK</small></span></div>; }
const navGroups = [
  { label: "WORKSPACE", items: [{ id: "dashboard", label: "Overview", icon: Home }, { id: "projects", label: "Projects", icon: BriefcaseBusiness }, { id: "materials", label: "Materials", icon: Boxes }, { id: "clients", label: "Clients", icon: Users }, { id: "people", label: "Team & vendors", icon: HardHat }] },
  { label: "MONEY & INSIGHT", items: [{ id: "transactions", label: "Transactions", icon: Wallet }, { id: "reports", label: "Reports", icon: BarChart3 }] },
];

export default function FieldDesk() {
  const [data, setData] = useState(seed);
  const [hydrated, setHydrated] = useState(false);
  const [active, setActive] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [modal, setModal] = useState(null);
  const [toast, setToast] = useState("");
  const [showNotifications, setShowNotifications] = useState(false);
  const [importError, setImportError] = useState("");
  const [bannerDismissed, setBannerDismissed] = useState(false);

  useEffect(() => {
    try { const saved = localStorage.getItem(STORE_KEY); if (saved) setData(normalizeWorkspaceData(JSON.parse(saved))); setBannerDismissed(localStorage.getItem("buildwell-fielddesk-banner-dismissed") === "true"); } catch { setToast("Saved data could not be read. The demo data is loaded instead."); }
    setHydrated(true);
  }, []);
  useEffect(() => { if (hydrated) localStorage.setItem(STORE_KEY, JSON.stringify(data)); }, [data, hydrated]);
  useEffect(() => { if (!toast) return; const timer = setTimeout(() => setToast(""), 3200); return () => clearTimeout(timer); }, [toast]);

  const receivedQuantities = useMemo(() => sumReceivedQuantities(data.materials, data.transactions), [data.materials, data.transactions]);
  const receivedMaterials = useMemo(() => data.materials.map((m) => ({ ...m, quantityReceived: receivedQuantities[m.id] || 0 })), [data.materials, receivedQuantities]);
  const totals = useMemo(() => {
    const projectValue = data.projects.reduce((sum, p) => sum + Number(p.contract || 0), 0);
    const billed = data.transactions.filter((t) => t.type === "billing").reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const collected = data.transactions.filter((t) => t.type === "collection").reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const purchases = data.transactions.filter((t) => t.type === "purchase").reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const expenses = data.transactions.filter((t) => ["expense", "supplierPayment", "contractorPayment"].includes(t.type)).reduce((sum, t) => sum + Number(t.amount || 0), 0);
    return { projectValue, billed, collected, outstanding: Math.max(0, billed - collected), purchases, expenses };
  }, [data]);

  const notify = (message) => { setToast(message); };
  const setModule = (id) => { setActive(id); setSidebarOpen(false); setSearch(""); setFilter("All"); };
  const openModal = (kind, extra = {}) => setModal({ kind, ...extra });
  const currentTitle = ({ dashboard: "Overview", projects: "Projects", materials: "Materials", clients: "Clients", people: "Team & vendors", transactions: "Transactions", reports: "Reports", settings: "Settings" })[active];
  const startAction = (type = "purchase", projectName, entity = "") => openModal("transaction", { form: { type, date: today(), entity, project: projectName || data.projects[0]?.name || "", materialId: data.materials[0]?.id || "", quantity: "", amount: "", mode: "Bank transfer", note: "" } });

  function saveProject(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get("name")).trim();
    if (!name) return;
    const id = `BW-${String(Date.now()).slice(-4)}`;
    const project = { id, name, type: form.get("type"), client: form.get("client"), manager: form.get("manager"), location: form.get("location"), start: form.get("start"), end: form.get("end"), contract: Number(form.get("contract")) || 0, budget: Number(form.get("budget")) || 0, status: form.get("status"), progress: 0 };
    const materialIds = [...new Set(form.getAll("materialIds").map(String))];
    setData((old) => ({ ...old, projects: [project, ...old.projects], projectMaterials: [...materialIds.map((materialId, index) => ({ id: `PM-${String(Date.now() + index).slice(-6)}`, projectId: id, materialId })), ...old.projectMaterials] })); setModal(null); notify("Project added to your register.");
  }
  function addProjectMaterial(project, form) {
    const type = form.get("type"); const materialId = form.get("materialId"); const quantity = Number(form.get("quantity")) || 0; const material = data.materials.find((item) => item.id === materialId);
    if (!material || quantity <= 0) return notify("Choose a material and enter a quantity above zero.");
    const transaction = { id: `${type === "purchase" ? "PUR" : "ISS"}-${String(Date.now()).slice(-6)}`, type, date: form.get("date") || today(), entity: type === "purchase" ? material.supplier : "Project material use", project: project.name, materialId, quantity, amount: Number(form.get("amount")) || 0, note: form.get("note") || "" };
    setData((old) => ({ ...old, transactions: [transaction, ...old.transactions] })); notify("Project material quantity recorded.");
  }
  function assignProjectMaterial(project, form) {
    const materialId = String(form.get("materialId") || "");
    const material = data.materials.find((item) => item.id === materialId);
    if (!material) return notify("Choose a material from the register.");
    if (data.projectMaterials.some((item) => item.projectId === project.id && item.materialId === materialId)) return notify("That material is already assigned to this project.");
    setData((old) => ({ ...old, projectMaterials: [{ id: `PM-${String(Date.now()).slice(-6)}`, projectId: project.id, materialId }, ...old.projectMaterials] }));
    notify(`${material.name} added to this project.`);
  }
  function addProjectWorker(project, form) {
    const name = String(form.get("name") || "").trim(); if (!name) return notify("Enter a worker name.");
    const id = `WRK-${String(Date.now()).slice(-6)}`; const role = String(form.get("role") || "Worker").trim(); const ratePerDay = Number(form.get("ratePerDay")) || 0;
    const worker = { id, projectId: project.id, name, role, ratePerDay };
    setData((old) => ({ ...old, projectWorkers: [worker, ...old.projectWorkers], people: old.people.some((person) => person.name.toLowerCase() === name.toLowerCase()) ? old.people : [{ id, name, role, type: "Contractor", project: project.name }, ...old.people] }));
    notify(`${name} added to this project.`);
  }
  function addWorkerDays(project, form) {
    const worker = data.projectWorkers.find((item) => item.id === form.get("workerId") && item.projectId === project.id); const days = Number(form.get("days")) || 0; const ratePerDay = Number(form.get("ratePerDay")) || 0;
    if (!worker || days <= 0) return notify("Choose a project worker and enter working days.");
    const log = { id: `DAY-${String(Date.now()).slice(-6)}`, projectId: project.id, workerId: worker.id, date: form.get("date") || today(), days, ratePerDay, amount: days * ratePerDay, note: form.get("note") || "" };
    setData((old) => ({ ...old, workerLogs: [log, ...old.workerLogs] })); notify("Worker days recorded.");
  }
  function addVehicleLog(project, form) {
    const days = Number(form.get("days")) || 0; if (days <= 0) return notify("Enter vehicle working days above zero.");
    const ratePerDay = Number(form.get("ratePerDay")) || 0; const log = { id: `VEH-${String(Date.now()).slice(-6)}`, projectId: project.id, vehicle: String(form.get("vehicle") || "Vehicle").trim(), registration: form.get("registration") || "", date: form.get("date") || today(), days, ratePerDay, amount: days * ratePerDay, note: form.get("note") || "" };
    setData((old) => ({ ...old, vehicleLogs: [log, ...old.vehicleLogs] })); notify("Vehicle use recorded.");
  }
  function addProjectExpense(project, form) {
    const amount = Number(form.get("amount")) || 0; if (amount <= 0) return notify("Enter an expense amount above zero.");
    const expense = { id: `EXP-${String(Date.now()).slice(-6)}`, type: "expense", date: form.get("date") || today(), entity: String(form.get("entity") || "Project expense").trim(), project: project.name, materialId: "", quantity: 0, amount, note: form.get("note") || "" };
    setData((old) => ({ ...old, transactions: [expense, ...old.transactions] })); notify("Project expense recorded.");
  }
  function saveMaterial(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get("name")).trim(); if (!name) return;
    const material = { id: `MAT-${String(Date.now()).slice(-4)}`, name, category: form.get("category"), unit: form.get("unit"), rate: Number(form.get("rate")) || 0, supplier: form.get("supplier") || "—" };
    setData((old) => ({ ...old, materials: [material, ...old.materials] })); setModal(null); notify("Material added to the register.");
  }
  function saveClient(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const name = String(form.get("name")).trim(); if (!name) return;
    const client = { id: `CL-${String(Date.now()).slice(-4)}`, name, company: form.get("company") || "Private client", phone: form.get("phone"), email: form.get("email"), projects: 0, balance: 0 };
    setData((old) => ({ ...old, clients: [client, ...old.clients] })); setModal(null); notify("Client added.");
  }
  function saveTransaction(event) {
    event.preventDefault(); const form = new FormData(event.currentTarget); const type = form.get("type"); const projectName = form.get("project"); const materialId = form.get("materialId"); const quantity = Number(form.get("quantity")) || 0; const amount = Number(form.get("amount")) || 0;
    if (!type) return;
    if (["purchase", "issue"].includes(type) && (!materialId || quantity <= 0)) return notify("Choose a material and enter a quantity above zero.");
    if (amount <= 0 && type !== "issue") return notify("Enter an amount above zero.");
    if (["billing"].includes(type)) { const project = data.projects.find((p) => p.name === projectName); const billed = data.transactions.filter((t) => t.type === "billing" && t.project === projectName).reduce((n, t) => n + Number(t.amount || 0), 0); if (!project || amount > Math.max(0, project.contract - billed)) return notify("That bill exceeds the project's remaining contract balance."); }
    const idPrefix = { purchase: "PUR", issue: "ISS", billing: "BIL", collection: "COL", supplierPayment: "PAY", contractorPayment: "PAY", expense: "EXP" }[type];
    const transaction = { id: `${idPrefix}-${String(Date.now()).slice(-4)}`, type, date: form.get("date") || today(), entity: form.get("entity") || typeLabel(type), project: projectName, materialId: ["purchase", "issue"].includes(type) ? materialId : "", quantity: ["purchase", "issue"].includes(type) ? quantity : 0, amount, mode: form.get("mode"), note: form.get("note") };
    setData((old) => ({ ...old, transactions: [transaction, ...old.transactions] })); setModal(null); notify(`${typeLabel(type)} recorded.`);
  }

  const visibleTransactions = data.transactions.filter((t) => (filter === "All" || typeLabel(t.type) === filter) && `${t.id} ${typeLabel(t.type)} ${t.entity} ${t.project} ${t.note}`.toLowerCase().includes(search.toLowerCase()));
  const visibleProjects = data.projects.filter((p) => (filter === "All" || p.status === filter) && `${p.id} ${p.name} ${p.client} ${p.location}`.toLowerCase().includes(search.toLowerCase()));
  const visibleMaterials = receivedMaterials.filter((m) => (filter === "All" || m.category === filter) && `${m.id} ${m.name} ${m.category} ${m.supplier}`.toLowerCase().includes(search.toLowerCase()));

  function exportTransactions() {
    const rows = [["ID", "Type", "Date", "Client / vendor", "Project", "Amount", "Note"], ...data.transactions.map((t) => [t.id, typeLabel(t.type), t.date, t.entity, t.project, t.amount, t.note])];
    const csv = rows.map((row) => row.map((value) => `"${String(value ?? "").replaceAll('"', '""')}"`).join(",")).join("\n"); downloadFile("buildwell-transactions.csv", csv, "text/csv;charset=utf-8");
  }
  async function exportProjectLedger(format, projects = data.projects) {
    const exporter = await import("./ledger-exports.mjs");
    const title = projects.length === 1 ? `${projects[0].name} Project Ledger` : "All Projects Ledger";
    if (format === "docx") await exporter.downloadLedgerDocx(data, projects, title);
    else exporter.downloadLedgerPdf(data, projects, title);
    notify(`${projects.length === 1 ? "Project" : "All-project"} ledger downloaded.`);
  }
  function exportBackup() { downloadFile(`buildwell-backup-${today()}.json`, JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), data }, null, 2), "application/json"); }
  async function importBackup(event) {
    const file = event.target.files?.[0]; if (!file) return; setImportError("");
    try { const parsed = JSON.parse(await file.text()); const incoming = parsed.data || parsed; if (!Array.isArray(incoming.projects) || !Array.isArray(incoming.materials) || !Array.isArray(incoming.transactions)) throw new Error("This file does not look like a Buildwell data backup."); if (!window.confirm("Import this backup and replace the data saved in this browser?")) return; setData(normalizeWorkspaceData(incoming)); notify("Backup restored in this browser."); }
    catch (error) { setImportError(error.message || "Could not read the backup."); }
    finally { event.target.value = ""; }
  }
  function resetDemo() { if (window.confirm("Reset this browser to the original demo data? Your local changes will be removed.")) { setData(seed); localStorage.removeItem(STORE_KEY); notify("Demo data restored."); } }

  return <div className="app-shell">
    <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>
      <div className="sidebar-brand"><Brand/><button className="sidebar-close" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}><X size={18}/></button></div>
      <nav className="side-nav" aria-label="Workspace navigation">{navGroups.map((group) => <div className="nav-group" key={group.label}><div className="nav-label">{group.label}</div>{group.items.map(({ id, label, icon: Icon }) => <button key={id} className={`nav-item ${active === id ? "active" : ""}`} onClick={() => setModule(id)}><Icon size={18}/><span>{label}</span></button>)}</div>)}</nav>
      <button className={`nav-item settings-link ${active === "settings" ? "active" : ""}`} onClick={() => setModule("settings")}><Settings size={18}/><span>Settings & backup</span></button>
      <div className="sidebar-bottom"><div className="offline-status"><span className="online-dot"/><span><b>Saved on this device</b><small>{hydrated ? "Local workspace ready" : "Loading workspace…"}</small></span></div><div className="sidebar-user"><div className="user-avatar">SM</div><span><b>Site manager</b><small>Buildwell Construction</small></span><ChevronDown size={14}/></div></div>
    </aside>
    {sidebarOpen && <button className="sidebar-scrim" aria-label="Close navigation" onClick={() => setSidebarOpen(false)}/>}

    <div className="app-main"><header className="topbar"><div className="topbar-left"><button className="mobile-menu" aria-label="Open navigation" onClick={() => setSidebarOpen(true)}><Menu size={21}/></button><div className="breadcrumbs"><span>Buildwell</span><ChevronRight size={14}/><b>{currentTitle}</b></div></div><div className="topbar-right"><span className="local-pill"><span/> Local mode</span><button className="icon-button notification-trigger" aria-label="View alerts" onClick={() => setShowNotifications(!showNotifications)}><Bell size={18}/></button>{showNotifications && <div className="notification-popover"><b>Site alerts</b><p>No new site alerts.</p><button onClick={() => { setModule("materials"); setShowNotifications(false); }}>Open materials <ArrowRight size={14}/></button></div>}<div className="top-avatar">SM</div></div></header>

    <main className="workspace"><div className="page-heading"><div><p className="date-kicker"><CalendarDays size={14}/>{new Intl.DateTimeFormat("en-IN", { weekday: "long", day: "numeric", month: "long", year: "numeric" }).format(new Date())}</p><h1>{currentTitle}</h1><p className="page-subtitle">{active === "dashboard" ? "A clear view of work, materials and money across your sites." : ({ projects: "Keep site timelines, budgets and project teams connected.", materials: "Track quantities received from supplier deliveries for your projects.", clients: "Client records, project links and outstanding balances.", people: "Keep your site team, contractors and suppliers organized.", transactions: "A single register for purchases, site issues, bills and payments.", reports: "Export your records or print a working summary.", settings: "Manage this browser workspace and your data backups." })[active]}</p></div><div className="heading-actions"><button className="button-secondary" onClick={() => startAction("expense")}><Plus size={16}/> Add expense</button><button className="button-primary" onClick={() => openModal("project")}><Plus size={17}/> New project</button></div></div>

    {active === "dashboard" && <Dashboard data={data} totals={totals} receivedMaterials={receivedMaterials} showDemoBanner={!bannerDismissed} onDismissBanner={() => { setBannerDismissed(true); localStorage.setItem("buildwell-fielddesk-banner-dismissed", "true"); }} onAction={startAction} onModule={setModule} onProject={(project) => openModal("projectDetail", { project })}/> }
    {active === "projects" && <ProjectsModule projects={visibleProjects} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} onNew={() => openModal("project")} onOpen={(project) => openModal("projectDetail", { project })}/>}
    {active === "materials" && <MaterialsModule materials={visibleMaterials} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} onNew={() => openModal("material")} onPurchase={() => startAction("purchase")} onIssue={() => startAction("issue")}/>}
    {active === "clients" && <ClientsModule clients={data.clients} search={search} setSearch={setSearch} onNew={() => openModal("client")}/>}
    {active === "people" && <PeopleModule people={data.people} search={search} setSearch={setSearch}/>}
    {active === "transactions" && <TransactionsModule transactions={visibleTransactions} materials={data.materials} search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} onNew={() => startAction("purchase")} onExport={exportTransactions}/>}
    {active === "reports" && <><section className="report-ledger-toolbar"><div><b>Project ledgers</b><small>Download one combined ledger for all projects, or open a project for its individual ledger.</small></div><button className="button-secondary" onClick={() => exportProjectLedger("pdf")}><Download size={15}/> All projects PDF</button><button className="button-secondary" onClick={() => exportProjectLedger("docx")}><FileText size={15}/> All projects DOCX</button></section><ReportsModule data={data} totals={totals} receivedMaterials={receivedMaterials} onExport={exportTransactions}/></>}
    {active === "settings" && <SettingsModule onExport={exportBackup} onImport={importBackup} onReset={resetDemo} error={importError}/>}

    <footer className="workspace-footer"><span>Buildwell Field Desk <span className="footer-dot">·</span> Browser workspace</span><span>Changes are stored on this device only</span></footer></main>
    <nav className="mobile-dock" aria-label="Primary navigation">{[{id:"dashboard",label:"Home",icon:Home},{id:"projects",label:"Projects",icon:BriefcaseBusiness},{id:"materials",label:"Materials",icon:Boxes},{id:"transactions",label:"Ledger",icon:Wallet}].map(({id,label,icon:Icon})=><button key={id} className={active===id?"active":""} onClick={()=>setModule(id)}><Icon size={19}/><span>{label}</span></button>)}<button onClick={()=>setSidebarOpen(true)}><Menu size={19}/><span>More</span></button></nav></div>

    {modal?.kind === "project" && <Dialog title="Create project" description="Add a job to your project register. You can fill in the remaining details later." onClose={() => setModal(null)}><form className="form-grid" onSubmit={saveProject}><Field label="Project name" required><input name="name" required placeholder="e.g. Garden Lane Residence" autoFocus/></Field><Field label="Project type"><select name="type"><option>Residential</option><option>Commercial</option><option>Industrial</option><option>Interior</option><option>Renovation</option><option>Road / infrastructure</option></select></Field><Field label="Client"><select name="client"><option value="">Select client</option>{data.clients.map((c) => <option key={c.id}>{c.name}</option>)}</select></Field><Field label="Project manager"><input name="manager" placeholder="Assign a manager"/></Field><Field label="Site address"><input name="location" placeholder="Area, city"/></Field><Field label="Status"><select name="status"><option>Planning</option><option>In progress</option><option>Attention</option><option>On hold</option></select></Field><Field label="Start date"><input name="start" type="date"/></Field><Field label="Expected completion"><input name="end" type="date"/></Field><Field label="Contract amount (₹)"><input name="contract" type="number" min="0" placeholder="0"/></Field><Field label="Estimated budget (₹)"><input name="budget" type="number" min="0" placeholder="0"/></Field><Field label="Materials to track"><select name="materialIds" multiple size="4" aria-label="Materials to track">{data.materials.map((item) => <option key={item.id} value={item.id}>{item.name} · {item.unit}</option>)}</select></Field><div className="form-actions"><button type="button" className="button-secondary" onClick={() => setModal(null)}>Cancel</button><button className="button-primary" type="submit"><Plus size={16}/> Add project</button></div></form></Dialog>}

    {modal?.kind === "material" && <Dialog title="Add material" description="Create a material record for tracking deliveries and project use." onClose={() => setModal(null)}><form className="form-grid" onSubmit={saveMaterial}><Field label="Material name" required><input name="name" required placeholder="e.g. Waterproofing membrane" autoFocus/></Field><Field label="Category"><select name="category"><option>Cement</option><option>Steel</option><option>Aggregates</option><option>Masonry</option><option>Electrical</option><option>Plumbing</option><option>Finishes</option><option>Other</option></select></Field><Field label="Unit of measure"><select name="unit"><option>Bags</option><option>Kg</option><option>Ton</option><option>Cu. ft.</option><option>Sq. ft.</option><option>Pcs</option><option>Length</option><option>Liter</option></select></Field><Field label="Purchase rate (₹ / unit)"><input name="rate" type="number" min="0" placeholder="0"/></Field><Field label="Preferred supplier"><input name="supplier" placeholder="Supplier name"/></Field><div className="form-actions"><button type="button" className="button-secondary" onClick={() => setModal(null)}>Cancel</button><button className="button-primary" type="submit"><Plus size={16}/> Add material</button></div></form></Dialog>}

    {modal?.kind === "client" && <Dialog title="Add client" description="Save client contact details to use on future project records." onClose={() => setModal(null)}><form className="form-grid" onSubmit={saveClient}><Field label="Client or contact name" required><input name="name" required placeholder="Full name" autoFocus/></Field><Field label="Company"><input name="company" placeholder="Company name or Private client"/></Field><Field label="Mobile number"><input name="phone" placeholder="+977 …"/></Field><Field label="Email"><input name="email" type="email" placeholder="name@example.com"/></Field><div className="form-actions"><button type="button" className="button-secondary" onClick={() => setModal(null)}>Cancel</button><button className="button-primary" type="submit"><Plus size={16}/> Save client</button></div></form></Dialog>}

    {modal?.kind === "transaction" && <TransactionDialog initial={modal.form} data={data} materials={receivedMaterials} onClose={() => setModal(null)} onSave={saveTransaction}/>}
    {modal?.kind === "projectDetail" && <ProjectWorkspace project={modal.project} data={data} onClose={() => setModal(null)} onBilling={() => startAction("billing", modal.project.name, modal.project.client)} onAddMaterial={addProjectMaterial} onAssignMaterial={assignProjectMaterial} onAddWorker={addProjectWorker} onLogWorker={addWorkerDays} onAddVehicle={addVehicleLog} onAddExpense={addProjectExpense} onExport={exportProjectLedger}/>}
    {toast && <div className="toast" role="status"><Check size={17}/>{toast}<button aria-label="Dismiss" onClick={() => setToast("")}><X size={15}/></button></div>}
  </div>;
}

function Field({ label, children, required }) { return <label className="field-label"><span>{label}{required && <i> *</i>}</span>{children}</label>; }
function Dialog({ title, description, onClose, children }) { useEffect(() => { const key = (e) => { if (e.key === "Escape") onClose(); }; document.addEventListener("keydown", key); document.body.style.overflow = "hidden"; return () => { document.removeEventListener("keydown", key); document.body.style.overflow = ""; }; }, [onClose]); return <div className="modal-scrim" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}><section className="modal" role="dialog" aria-modal="true" aria-labelledby="dialog-title"><div className="modal-heading"><div><h2 id="dialog-title">{title}</h2>{description && <p>{description}</p>}</div><button className="icon-button" aria-label="Close dialog" onClick={onClose}><X size={18}/></button></div>{children}</section></div>; }
function TransactionDialog({ initial, data, materials, onClose, onSave }) {
  const [type, setType] = useState(initial?.type || "purchase");
  const material = type === "issue" || type === "purchase";
  const needsProject = ["purchase", "issue", "billing", "expense", "contractorPayment"].includes(type);
  const needsEntity = ["purchase", "billing", "collection", "supplierPayment", "contractorPayment", "expense"].includes(type);
  const title = type === "issue" ? "Record site material use" : type === "billing" ? "Create client bill" : `${typeLabel(type)} entry`;
  return <Dialog title={title} description="This entry is saved in your local workspace." onClose={onClose}><form className="form-grid" onSubmit={onSave}><Field label="Entry type"><select name="type" value={type} onChange={(e) => setType(e.target.value)}><option value="purchase">Material receipt</option><option value="issue">Site material use</option><option value="billing">Client billing</option><option value="collection">Client collection</option><option value="supplierPayment">Supplier payment</option><option value="contractorPayment">Contractor payment</option><option value="expense">Project expense</option></select></Field><Field label="Date"><input name="date" type="date" defaultValue={initial?.date || today()} required/></Field>{needsEntity && <Field label={type === "purchase" || type === "supplierPayment" ? "Supplier" : type === "contractorPayment" ? "Contractor" : type === "expense" ? "Payee / category" : "Client"}><input name="entity" placeholder="Name" defaultValue={initial?.entity || ""}/></Field>}{needsProject && <Field label="Project"><select name="project" defaultValue={initial?.project || data.projects[0]?.name}>{data.projects.map((p) => <option key={p.id}>{p.name}</option>)}</select></Field>}{material && <><Field label="Material"><select name="materialId" defaultValue={initial?.materialId || materials[0]?.id}>{materials.map((m) => <option key={m.id} value={m.id}>{m.name} · {m.quantityReceived.toLocaleString("en-IN")} {m.unit} received</option>)}</select></Field><Field label="Quantity"><input name="quantity" type="number" min="1" step="any" required placeholder="0"/></Field></>}{type !== "issue" && <Field label={`Amount (₹)${type === "billing" ? " · cannot exceed contract balance" : ""}`}><input name="amount" type="number" min="1" step="any" required placeholder="0"/></Field>}{["collection", "supplierPayment", "contractorPayment"].includes(type) && <Field label="Payment mode"><select name="mode"><option>Bank transfer</option><option>Cash</option><option>UPI</option><option>Cheque</option></select></Field>}<Field label="Note / reference"><input name="note" placeholder="Optional details"/></Field><div className="form-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancel</button><button className="button-primary" type="submit"><Check size={16}/> Save entry</button></div></form></Dialog>;
}
function ProjectDetail({ project, data, onClose, onBilling }) {
  const bills = data.transactions.filter((t) => t.type === "billing" && t.project === project.name).reduce((n, t) => n + Number(t.amount || 0), 0);
  const paid = data.transactions.filter((t) => t.type === "collection" && t.project === project.name).reduce((n, t) => n + Number(t.amount || 0), 0);
  const balance = Math.max(0, project.contract - bills);
  return <Dialog title={project.name} description={`${project.id} · ${project.type} · ${project.location || "Location not set"}`} onClose={onClose}><div className="project-detail"><div className="detail-status"><Status value={project.status}/><span>{project.progress}% complete</span></div><div className="progress-track"><i style={{ width: `${project.progress}%` }}/></div><div className="detail-finances"><div><small>CONTRACT VALUE</small><b>{money(project.contract)}</b></div><div><small>BILLED TO DATE</small><b>{money(bills)}</b></div><div><small>REMAINING TO BILL</small><b>{money(balance)}</b></div><div><small>COLLECTED</small><b>{money(paid)}</b></div></div><div className="detail-grid"><p><span>Client</span><b>{project.client || "Not assigned"}</b></p><p><span>Project manager</span><b>{project.manager || "Not assigned"}</b></p><p><span>Start date</span><b>{dateLabel(project.start)}</b></p><p><span>Expected completion</span><b>{dateLabel(project.end)}</b></p><p><span>Estimated budget</span><b>{money(project.budget)}</b></p><p><span>Project type</span><b>{project.type}</b></p></div><div className="form-actions"><button className="button-secondary" onClick={onClose}>Close</button><button className="button-primary" onClick={onBilling}><FileText size={16}/> New client bill</button></div></div></Dialog>;
}
function Status({ value }) { const cls = value === "Completed" ? "status-complete" : value === "Attention" || value === "On hold" ? "status-attention" : value === "Planning" ? "status-planning" : "status-progress"; return <span className={`status ${cls}`}><i/>{value || "In progress"}</span>; }
function Metric({ title, value, detail, icon: Icon, tone = "blue", onClick }) { return <button className={`metric metric-${tone}`} onClick={onClick}><span className="metric-icon"><Icon size={18}/></span><span className="metric-label">{title}</span><b>{value}</b><small>{detail}</small></button>; }
function Dashboard({ data, totals, receivedMaterials, showDemoBanner, onDismissBanner, onAction, onModule, onProject }) {
  const running = data.projects.filter((p) => p.status === "In progress").length;
  const actTypes = [{ id: "project", label: "New project", icon: BriefcaseBusiness, action: () => onModule("projects") }, { id: "purchase", label: "Material receipt", icon: ShoppingCart, action: () => onAction("purchase") }, { id: "issue", label: "Site material use", icon: Package, action: () => onAction("issue") }, { id: "billing", label: "Client bill", icon: FileText, action: () => onAction("billing") }, { id: "collection", label: "Record collection", icon: ArrowDownLeft, action: () => onAction("collection") }, { id: "expense", label: "Add expense", icon: CircleDollarSign, action: () => onAction("expense") }];
  const maxChart = Math.max(1, ...data.projects.map((p) => p.contract));
  return <>
    {showDemoBanner && <div className="demo-banner"><span><ShieldCheck size={17}/><span><b>Sample workspace</b> — Explore the workflows with example records. New changes are saved only in this browser.</span></span><button aria-label="Dismiss sample workspace message" onClick={onDismissBanner}><X size={16}/></button></div>}
    <section className="quick-actions"><div className="section-head"><div><h2>Quick actions</h2><p>Get a site task moving</p></div><span className="shortcut-hint"><SlidersHorizontal size={14}/> Common workflows</span></div><div className="quick-action-list">{actTypes.map(({ id, label, icon: Icon, action }) => <button key={id} className={`quick-action qa-${id}`} onClick={action}><span><Icon size={18}/></span><b>{label}</b><ArrowUpRight size={14} className="qa-arrow"/></button>)}</div></section>
    <div className="metric-grid"><Metric title="Active projects" value={running} detail={`${data.projects.length} projects in register`} icon={BriefcaseBusiness} tone="blue" onClick={() => onModule("projects")}/><Metric title="Contract value" value={compactMoney(totals.projectValue)} detail="Across all projects" icon={CircleDollarSign} tone="orange" onClick={() => onModule("reports")}/><Metric title="Billed to date" value={compactMoney(totals.billed)} detail={`${compactMoney(totals.outstanding)} billed balance`} icon={FileText} tone="violet" onClick={() => onModule("transactions")}/><Metric title="Collected" value={compactMoney(totals.collected)} detail="Recorded client collections" icon={Wallet} tone="green" onClick={() => onModule("transactions")}/></div>
    <div className="dashboard-grid"><section className="panel project-panel"><div className="panel-heading"><div><h2>Project pulse</h2><p>Current work across your sites</p></div><button className="view-link" onClick={() => onModule("projects")}>All projects <ArrowRight size={14}/></button></div><div className="project-list">{data.projects.slice(0, 4).map((p) => <button className="project-line" key={p.id} onClick={() => onProject(p)}><span className="project-code">{p.id}</span><span className="project-main"><b>{p.name}</b><small>{p.client || "Client not assigned"} · {p.manager || "No manager"}</small><span className="progress-track"><i style={{ width: `${p.progress}%` }}/></span></span><span className="project-status"><Status value={p.status}/><small>{p.progress}%</small></span></button>)}</div></section>
    <section className="panel stock-panel"><div className="panel-heading"><div><h2>Materials received</h2><p>Quantities recorded from supplier deliveries</p></div><button className="panel-icon" onClick={() => onModule("materials")} aria-label="Open materials"><Boxes size={17}/></button></div>{receivedMaterials.some((m) => m.quantityReceived > 0) ? <div className="low-stock-list">{receivedMaterials.filter((m) => m.quantityReceived > 0).sort((a, b) => b.quantityReceived - a.quantityReceived).slice(0, 4).map((m) => <div className="low-stock-item" key={m.id}><span className="stock-material-icon"><Package size={16}/></span><span className="stock-item-name"><b>{m.name}</b><small>Total quantity received</small></span><span className="stock-number"><b>{m.quantityReceived.toLocaleString("en-IN")}</b><small>{m.unit}</small></span></div>)}</div> : <div className="empty-inline"><Package size={20}/> No material receipts recorded yet.</div>}<button className="stock-link" onClick={() => onModule("materials")}>View material register <ArrowRight size={14}/></button></section>
    <section className="panel chart-panel"><div className="panel-heading"><div><h2>Contract overview</h2><p>Contract value by active site</p></div><button className="panel-icon" onClick={() => onModule("reports")} aria-label="Open reports"><BarChart3 size={17}/></button></div><div className="bar-chart">{data.projects.slice(0, 4).map((p) => <div className="bar-row" key={p.id}><span title={p.name}>{p.name}</span><div><i style={{ width: `${Math.max(5, (p.contract / maxChart) * 100)}%` }}/></div><b>{compactMoney(p.contract)}</b></div>)}</div><div className="chart-foot"><span><i/>Contract value</span><button onClick={() => onModule("reports")}>View report <ArrowRight size={13}/></button></div></section>
    <section className="panel activity-panel"><div className="panel-heading"><div><h2>Recent activity</h2><p>Latest entries from your workspace</p></div><button className="view-link" onClick={() => onModule("transactions")}>See all <ArrowRight size={14}/></button></div><div className="activity-list">{data.transactions.slice(0, 5).map((t) => { const Icon = typeIcon(t.type); return <div className="activity-item" key={t.id}><span className={`activity-icon act-${t.type}`}><Icon size={15}/></span><div><b>{typeLabel(t.type)} <small>{t.id}</small></b><p>{t.entity} · {t.project}</p></div><span className="activity-amount">{t.type === "issue" ? `${t.quantity} units` : money(t.amount)}</span></div>; })}</div></section></div>
    <div className="dashboard-footnotes"><span><Archive size={14}/> Material receipt value: {money(totals.purchases)}</span><span><Wallet size={14}/> Payments & expenses: {money(totals.expenses)}</span><button onClick={() => onModule("reports")}>Open financial summary <ArrowRight size={13}/></button></div>
  </>;
}
function SearchTools({ search, setSearch, filter, setFilter, options = ["All"], placeholder = "Search records…", action, actionLabel }) { return <div className="list-toolbar"><label className="search-box"><Search size={17}/><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder={placeholder}/>{search && <button aria-label="Clear search" onClick={() => setSearch("")}><X size={14}/></button>}</label><label className="filter-box"><SlidersHorizontal size={15}/><select value={filter} onChange={(e) => setFilter(e.target.value)}>{options.map((option) => <option key={option}>{option}</option>)}</select><ChevronDown size={13}/></label>{action && <button className="button-primary toolbar-action" onClick={action}><Plus size={16}/>{actionLabel}</button>}</div>; }
function ProjectsModule({ projects, search, setSearch, filter, setFilter, onNew, onOpen }) { return <><SearchTools search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} options={["All", "In progress", "Planning", "Attention", "On hold", "Completed"]} placeholder="Search projects, clients or site…" action={onNew} actionLabel="New project"/><div className="module-stats"><b>{projects.length}</b> projects shown <span>·</span> Keep budgets, dates and assigned teams together.</div><div className="data-table-wrap"><table className="data-table"><thead><tr><th>PROJECT</th><th>CLIENT / MANAGER</th><th>STATUS</th><th>PROGRESS</th><th>CONTRACT VALUE</th><th>EXPECTED END</th><th></th></tr></thead><tbody>{projects.map((p) => <tr key={p.id} onClick={() => onOpen(p)}><td><span className="table-entity"><i className="table-project-icon"><Building2 size={16}/></i><span><b>{p.name}</b><small>{p.id} · {p.type}</small></span></span></td><td><b className="table-main">{p.client || "—"}</b><small className="table-secondary">{p.manager || "No manager"}</small></td><td><Status value={p.status}/></td><td><span className="table-progress"><b>{p.progress}%</b><i><span style={{ width: `${p.progress}%` }}/></i></span></td><td className="numeric-cell">{money(p.contract)}</td><td>{dateLabel(p.end)}</td><td><ChevronRight size={16} className="row-chevron"/></td></tr>)}</tbody></table>{projects.length === 0 && <EmptyState title="No projects match" detail="Try another search or add a project to your register."/>}</div></>; }
function MaterialsModule({ materials, search, setSearch, filter, setFilter, onNew, onPurchase, onIssue }) { return <><div className="module-action-strip"><div className="action-note"><span className="action-note-icon"><Boxes size={17}/></span><span><b>Material receipt register</b><small>Quantities show deliveries recorded for your projects.</small></span></div><div><button className="button-secondary" onClick={onIssue}><ArrowUpRight size={15}/> Record site use</button><button className="button-secondary" onClick={onPurchase}><ShoppingCart size={15}/> Record receipt</button><button className="button-primary" onClick={onNew}><Plus size={16}/> Add material</button></div></div><SearchTools search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} options={["All", ...new Set(materials.map((m) => m.category))]} placeholder="Search material or supplier…"/><div className="module-stats"><b>{materials.length}</b> materials listed <span>·</span> Totals come from recorded delivery entries.</div><div className="data-table-wrap"><table className="data-table inventory-table"><thead><tr><th>MATERIAL</th><th>CATEGORY</th><th>QUANTITY RECEIVED</th><th>UNIT RATE</th><th>PREFERRED SUPPLIER</th></tr></thead><tbody>{materials.map((m) => <tr key={m.id}><td><span className="table-entity"><i className="table-material-icon"><Package size={16}/></i><span><b>{m.name}</b><small>{m.id}</small></span></span></td><td>{m.category}</td><td className="numeric-cell">{m.quantityReceived.toLocaleString("en-IN")} {m.unit}</td><td>{money(m.rate)}</td><td>{m.supplier}</td></tr>)}</tbody></table>{materials.length === 0 && <EmptyState title="No materials found" detail="Try another filter or add a material record."/>}</div></>; }
function ClientsModule({ clients, search, setSearch, onNew }) { const filtered = clients.filter((c) => `${c.id} ${c.name} ${c.company} ${c.phone} ${c.email}`.toLowerCase().includes(search.toLowerCase())); return <><SearchTools search={search} setSearch={setSearch} filter="All" setFilter={() => {}} placeholder="Search client, business or phone…" action={onNew} actionLabel="Add client"/><div className="client-card-grid">{filtered.map((c) => <article className="client-card" key={c.id}><div className="client-card-top"><span className="client-avatar">{c.name.slice(0, 1)}</span><span className="client-code">{c.id}</span><button className="icon-button" aria-label={`View ${c.name}`}><ArrowUpRight size={16}/></button></div><h3>{c.name}</h3><p>{c.company}</p><div className="client-contact"><span>{c.phone || "Phone not set"}</span><span>{c.email || "Email not set"}</span></div><div className="client-card-bottom"><span>{c.projects} linked project{c.projects === 1 ? "" : "s"}</span><b>{money(c.balance)} <small>outstanding</small></b></div></article>)}</div>{filtered.length === 0 && <EmptyState title="No clients found" detail="Add a client record to keep contacts together."/>}</>; }
function PeopleModule({ people, search, setSearch }) { const filtered = people.filter((p) => `${p.id} ${p.name} ${p.role} ${p.type} ${p.project}`.toLowerCase().includes(search.toLowerCase())); return <><div className="module-stats"><b>{people.length}</b> people and business contacts <span>·</span> Team, contractors and suppliers linked to current work.</div><SearchTools search={search} setSearch={setSearch} filter="All" setFilter={() => {}} placeholder="Search name, role or project…"/><div className="people-grid">{filtered.map((p) => <article className="person-card" key={p.id}><span className={`person-avatar person-${p.type.toLowerCase()}`}>{p.name.split(" ").map((x) => x[0]).join("").slice(0, 2)}</span><div className="person-info"><b>{p.name}</b><span>{p.role}</span><small>{p.project}</small></div><span className="person-type">{p.type}</span></article>)}</div>{filtered.length === 0 && <EmptyState title="No matching records" detail="Try a different search term."/>}</>; }
function TransactionsModule({ transactions, materials, search, setSearch, filter, setFilter, onNew, onExport }) { const options = ["All", ...new Set(transactions.map((t) => typeLabel(t.type)))]; return <><div className="transaction-summary"><span><b>{transactions.length}</b><small>entries</small></span><span><b>{money(transactions.reduce((s, t) => s + Number(t.amount || 0), 0))}</b><small>total of recorded transaction amounts</small></span><button className="button-secondary" onClick={onExport}><Download size={15}/> Export CSV</button><button className="button-primary" onClick={onNew}><Plus size={16}/> New entry</button></div><SearchTools search={search} setSearch={setSearch} filter={filter} setFilter={setFilter} options={options} placeholder="Search reference, entity or project…"/><div className="data-table-wrap"><table className="data-table"><thead><tr><th>REFERENCE</th><th>ENTRY TYPE</th><th>DATE</th><th>CLIENT / VENDOR</th><th>PROJECT / NOTE</th><th>AMOUNT</th></tr></thead><tbody>{transactions.map((t) => { const Icon = typeIcon(t.type); const matName = t.materialId ? materials.find((m) => m.id === t.materialId)?.name || "Material" : ""; return <tr key={t.id}><td><span className="mono-id">{t.id}</span></td><td><span className="transaction-type"><Icon size={15}/>{typeLabel(t.type)}</span></td><td>{dateLabel(t.date)}</td><td><b className="table-main">{t.entity}</b><small className="table-secondary">{t.mode || ""}</small></td><td><b className="table-main">{t.project || "—"}</b><small className="table-secondary">{matName ? `${t.quantity} units · ${matName}` : t.note}</small></td><td className="numeric-cell">{t.type === "issue" ? <span title={money(t.amount)}>{t.quantity} units</span> : money(t.amount)}</td></tr>; })}</tbody></table>{transactions.length === 0 && <EmptyState title="No transactions found" detail="Try a different filter or add a new entry."/>}</div></>; }
function ReportsModule({ data, totals, receivedMaterials, onExport }) { const projectTotal = data.projects.reduce((sum, p) => sum + p.contract, 0); const receiptMaterials = receivedMaterials.filter((m) => m.quantityReceived > 0); return <><div className="report-intro"><div><span className="report-kicker"><FileBarChart size={17}/> MANAGEMENT SUMMARY</span><h2>Numbers you can work with.</h2><p>Snapshot from records stored in this browser. Export transactions for a spreadsheet view.</p></div><button className="button-primary" onClick={onExport}><Download size={16}/> Export transactions CSV</button></div><div className="report-metrics"><div><small>Total contract value</small><b>{money(projectTotal)}</b><span>{data.projects.length} projects</span></div><div><small>Billed to date</small><b>{money(totals.billed)}</b><span>Across all running bills</span></div><div><small>Collected from clients</small><b>{money(totals.collected)}</b><span>{money(totals.outstanding)} billed balance</span></div><div><small>Material & project costs</small><b>{money(totals.purchases + totals.expenses)}</b><span>Recorded costs</span></div></div><div className="report-grid"><section className="panel"><div className="panel-heading"><div><h2>Project register summary</h2><p>Value and completion by job</p></div><BriefcaseBusiness size={17}/></div><div className="report-projects">{data.projects.map((p) => <div key={p.id}><span><b>{p.name}</b><small>{p.id} · {p.status}</small></span><span><b>{money(p.contract)}</b><small>{p.progress}% complete</small></span></div>)}</div></section><section className="panel"><div className="panel-heading"><div><h2>Materials received</h2><p>Quantities recorded from supplier delivery entries</p></div><Boxes size={17}/></div>{receiptMaterials.length ? <div className="report-projects">{receiptMaterials.map((m) => <div key={m.id}><span><b>{m.name}</b><small>{m.id}</small></span><span><b>{m.quantityReceived.toLocaleString("en-IN")} {m.unit}</b><small>Received to date</small></span></div>)}</div> : <div className="empty-inline"><Package size={20}/> No material receipts recorded yet.</div>}</section></div><p className="report-disclaimer"><ShieldCheck size={15}/> Totals are calculated from local sample and user-entered records. They are not audited financial statements.</p></>; }
function SettingsModule({ onExport, onImport, onReset, error }) { return <><div className="settings-layout"><section className="settings-card"><div className="settings-icon"><Download size={18}/></div><div className="settings-card-content"><h2>Back up your workspace</h2><p>Download a JSON copy of projects, contacts, materials, and transactions saved in this browser.</p><button className="button-primary" onClick={onExport}><Download size={16}/> Download JSON backup</button></div></section><section className="settings-card"><div className="settings-icon"><Upload size={18}/></div><div className="settings-card-content"><h2>Restore from backup</h2><p>Import a previous Buildwell backup into this browser. It replaces the records currently saved here.</p><label className="button-secondary file-picker"><Upload size={15}/> Choose JSON file<input type="file" accept="application/json,.json" onChange={onImport}/></label>{error && <p className="import-error">{error}</p>}</div></section><section className="settings-card settings-warning"><div className="settings-icon"><RotateCcw size={18}/></div><div className="settings-card-content"><h2>Reset the demo data</h2><p>Restore the original sample projects, clients, materials and transactions. Your local changes will be removed.</p><button className="button-danger" onClick={onReset}><RotateCcw size={15}/> Reset this browser</button></div></section></div><section className="local-info"><span><ShieldCheck size={17}/></span><div><b>Local-first prototype</b><p>There is no sign-in, shared database, cloud backup, or payment gateway. Data belongs to this browser profile. Clearing browser data will remove it; use JSON backup to keep a copy.</p></div></section></>; }
function EmptyState({ title, detail }) { return <div className="empty-state"><span><Search size={20}/></span><b>{title}</b><p>{detail}</p></div>; }
