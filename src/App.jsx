import { useState, useEffect } from "react";

// ── COLORS CAPATECH  ──────────────────────────────────────────────────────────
const ORANGE      = "#F39200";
const ORANGE_DARK = "#d97e00";
const ORANGE_LIGHT= "#fff3e0";
const ORANGE_MID  = "#ffe0b2";
const TEXT        = "#1a1a1a";
const TEXT_MUTED  = "#7a6a55";
const BG_CARD     = "#fffaf4";
const BG_SECTION  = "#fff8ee";
const BORDER      = "#f5d9a8";

const TABS      = ["🏠 Dashboard", "⏱️ Registrar Soporte", "👥 Clientes", "📄 Reportes"];
const ENGINEERS = ["Carlos M.", "Ana R.", "Luis P.", "María G.", "Jorge T."];

const INIT_CLIENTS = [
  { id: "c1", name: "Empresa Alpha",  totalHours: 40, usedHours: 12.5, active: true },
  { id: "c2", name: "Empresa Beta",   totalHours: 20, usedHours: 18,   active: true },
  { id: "c3", name: "Empresa Gamma",  totalHours: 60, usedHours: 5,    active: true },
];

const INIT_LOGS = [
  { id: "l1", clientId: "c1", ticket: "FD-1021", engineer: "Carlos M.", date: "2026-02-10", hours: 2,   description: "Configuración de VPN Azure" },
  { id: "l2", clientId: "c1", ticket: "FD-1035", engineer: "Ana R.",    date: "2026-02-14", hours: 1.5, description: "Revisión de alertas en Azure Monitor" },
  { id: "l3", clientId: "c2", ticket: "FD-1040", engineer: "Luis P.",   date: "2026-02-17", hours: 3,   description: "Migración de VM a nueva región" },
  { id: "l4", clientId: "c3", ticket: "FD-1055", engineer: "María G.",  date: "2026-02-20", hours: 2,   description: "Diagnóstico de red y latencia" },
];

// ── HELPERS ──────────────────────────────────────────────────────────────────
const fmt         = n  => Number(n).toFixed(1);
const pct         = (used, total) => Math.min(100, Math.round((used / total) * 100));
const statusColor = p  => p >= 90 ? "#e53935" : p >= 70 ? "#fb8c00" : "#43a047";
const statusLabel = p  => p >= 90 ? "⚠️ Crítico" : p >= 70 ? "🟡 Bajo" : "🟢 OK";

// ── BASE COMPONENTS ─────────────────────────────────────────────────────────
function Bar({ used, total, height = 8 }) {
  const p = pct(used, total);
  return (
    <div style={{ background: ORANGE_MID, borderRadius: 99, height, width: "100%", overflow: "hidden" }}>
      <div style={{ width: `${p}%`, height: "100%", background: statusColor(p), borderRadius: 99, transition: "width .4s" }} />
    </div>
  );
}

function Card({ children, style }) {
  return (
    <div style={{ background: BG_CARD, borderRadius: 14, padding: 20, border: `1px solid ${BORDER}`, ...style }}>
      {children}
    </div>
  );
}

function Badge({ text, color }) {
  return (
    <span style={{ background: color + "22", color, borderRadius: 20, padding: "2px 10px", fontSize: 11, fontWeight: 700, border: `1px solid ${color}44` }}>
      {text}
    </span>
  );
}

const INP = {
  background: "#ffffff",
  border: `1px solid ${BORDER}`,
  color: TEXT,
  borderRadius: 8,
  padding: "10px 14px",
  fontSize: 14,
  width: "100%",
  boxSizing: "border-box",
};

// ── TAB 1: DASHBOARD ─────────────────────────────────────────────────────────
function Dashboard({ clients, logs }) {
  const alertClients     = clients.filter(c => c.active && pct(c.usedHours, c.totalHours) >= 70);
  const hoursThisMonth   = logs.filter(l => l.date.startsWith("2026-03")).reduce((s, l) => s + l.hours, 0);
  const logsThisMonth    = logs.filter(l => l.date.startsWith("2026-03")).length;

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
      {/* KPIs */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12 }}>
        {[
          { label: "Clientes activos",  value: clients.filter(c => c.active).length, icon: "👥" },
          { label: "Soportes este mes", value: logsThisMonth,                         icon: "🎫" },
          { label: "Horas este mes",    value: fmt(hoursThisMonth) + "h",             icon: "⏱️" },
          { label: "Alertas activas",   value: alertClients.length,                   icon: "⚠️" },
        ].map(k => (
          <div key={k.label} style={{ background: ORANGE, borderRadius: 14, padding: 18, textAlign: "center" }}>
            <div style={{ fontSize: 24 }}>{k.icon}</div>
            <div style={{ fontSize: 26, fontWeight: 800, color: "#fff", marginTop: 4 }}>{k.value}</div>
            <div style={{ fontSize: 12, color: "#fff3e0", marginTop: 2 }}>{k.label}</div>
          </div>
        ))}
      </div>

      {/* Alerts */}
      {alertClients.length > 0 && (
        <Card style={{ border: "1px solid #e5393544" }}>
          <div style={{ color: "#e53935", fontWeight: 700, marginBottom: 12, fontSize: 14 }}>⚠️ Clientes con horas bajas</div>
          {alertClients.map(c => (
            <div key={c.id} style={{ marginBottom: 10 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                <span style={{ color: TEXT, fontSize: 13, fontWeight: 600 }}>{c.name}</span>
                <span style={{ color: statusColor(pct(c.usedHours, c.totalHours)), fontSize: 12 }}>
                  {fmt(c.totalHours - c.usedHours)}h restantes
                </span>
              </div>
              <Bar used={c.usedHours} total={c.totalHours} height={6} />
            </div>
          ))}
        </Card>
      )}

      {/* States */}
      <Card>
        <div style={{ color: TEXT, fontWeight: 700, marginBottom: 16, fontSize: 14 }}>📊 Estado de bolsas de horas</div>
        {clients.filter(c => c.active).map(c => {
          const p = pct(c.usedHours, c.totalHours);
          return (
            <div key={c.id} style={{ marginBottom: 18 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ color: TEXT, fontSize: 14, fontWeight: 600 }}>{c.name}</span>
                <span style={{ color: TEXT_MUTED, fontSize: 12 }}>{fmt(c.usedHours)}h / {c.totalHours}h ({p}%)</span>
              </div>
              <Bar used={c.usedHours} total={c.totalHours} height={10} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 6 }}>
                <Badge text={statusLabel(p)} color={statusColor(p)} />
                <span style={{ color: TEXT_MUTED, fontSize: 12 }}>{fmt(c.totalHours - c.usedHours)}h disponibles</span>
              </div>
            </div>
          );
        })}
      </Card>

      {/* Last supports */}
      <Card>
        <div style={{ color: TEXT, fontWeight: 700, marginBottom: 12, fontSize: 14 }}>🕐 Últimos soportes registrados</div>
        {[...logs].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 5).map(l => {
          const c = clients.find(x => x.id === l.clientId);
          return (
            <div key={l.id} style={{ display: "flex", gap: 12, alignItems: "flex-start", padding: "10px 0", borderBottom: `1px solid ${BORDER}` }}>
              <div style={{ background: ORANGE_LIGHT, color: ORANGE_DARK, borderRadius: 8, padding: "4px 10px", fontSize: 12, fontWeight: 700, whiteSpace: "nowrap", border: `1px solid ${ORANGE_MID}` }}>
                {l.hours}h
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ color: TEXT, fontSize: 13, fontWeight: 600 }}>
                  {c?.name} <span style={{ color: TEXT_MUTED, fontWeight: 400 }}>· {l.ticket}</span>
                </div>
                <div style={{ color: TEXT_MUTED, fontSize: 12, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.description}</div>
                <div style={{ color: "#aaa", fontSize: 11, marginTop: 2 }}>{l.date} · {l.engineer}</div>
              </div>
            </div>
          );
        })}
      </Card>
    </div>
  );
}

// ── TAB 2: Support register ─────────────────────────────────────────────────
function RegisterTab({ clients, logs, setLogs, setClients }) {
  const [form, setForm] = useState({
    clientId: "", ticket: "", engineer: "",
    date: new Date().toISOString().split("T")[0],
    hours: "", description: "",
  });
  const [saved,  setSaved]  = useState(false);
  const [error,  setError]  = useState("");

  const client    = clients.find(c => c.id === form.clientId);
  const remaining = client ? client.totalHours - client.usedHours : null;

  function handleChange(k, v) { setForm(p => ({ ...p, [k]: v })); setError(""); }

  function submit() {
    if (!form.clientId || !form.ticket || !form.engineer || !form.date || !form.hours || !form.description) {
      setError("Por favor completa todos los campos."); return;
    }
    const h = parseFloat(form.hours);
    if (isNaN(h) || h <= 0)  { setError("Las horas deben ser un número mayor a 0."); return; }
    if (h > remaining)        { setError(`El cliente solo tiene ${fmt(remaining)}h disponibles.`); return; }

    const log = { id: "l" + Date.now(), clientId: form.clientId, ticket: form.ticket, engineer: form.engineer, date: form.date, hours: h, description: form.description };
    setLogs(p    => [...p, log]);
    setClients(p => p.map(c => c.id === form.clientId ? { ...c, usedHours: c.usedHours + h } : c));
    setForm(p    => ({ ...p, clientId: "", ticket: "", engineer: "", hours: "", description: "" }));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <div style={{ color: TEXT, fontWeight: 700, fontSize: 15, marginBottom: 20 }}>➕ Nuevo registro de soporte</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(200px,1fr))", gap: 14 }}>
          {[
            {
              label: "Cliente *",
              el: (
                <select value={form.clientId} onChange={e => handleChange("clientId", e.target.value)} style={INP}>
                  <option value="">Seleccionar cliente...</option>
                  {clients.filter(c => c.active).map(c => (
                    <option key={c.id} value={c.id}>{c.name} ({fmt(c.totalHours - c.usedHours)}h disp.)</option>
                  ))}
                </select>
              ),
            },
            { label: "Ticket FreshDesk *", el: <input value={form.ticket}   onChange={e => handleChange("ticket",   e.target.value)} placeholder="FD-0000" style={INP} /> },
            {
              label: "Ingeniero *",
              el: (
                <select value={form.engineer} onChange={e => handleChange("engineer", e.target.value)} style={INP}>
                  <option value="">Seleccionar...</option>
                  {ENGINEERS.map(e => <option key={e} value={e}>{e}</option>)}
                </select>
              ),
            },
            { label: "Fecha *",             el: <input type="date"   value={form.date}   onChange={e => handleChange("date",   e.target.value)} style={INP} /> },
            { label: "Horas consumidas *",  el: <input type="number" value={form.hours}  onChange={e => handleChange("hours",  e.target.value)} step="0.5" min="0.5" placeholder="ej. 1.5" style={INP} /> },
          ].map(f => (
            <div key={f.label}>
              <label style={{ color: TEXT_MUTED, fontSize: 12, display: "block", marginBottom: 6 }}>{f.label}</label>
              {f.el}
            </div>
          ))}
        </div>

        <div style={{ marginTop: 14 }}>
          <label style={{ color: TEXT_MUTED, fontSize: 12, display: "block", marginBottom: 6 }}>Descripción del soporte *</label>
          <textarea value={form.description} onChange={e => handleChange("description", e.target.value)}
            placeholder="Describe brevemente el soporte realizado..." rows={3}
            style={{ ...INP, resize: "vertical" }} />
        </div>

        {/* Preview hours */}
        {client && (
          <div style={{ background: ORANGE_LIGHT, borderRadius: 10, padding: 14, marginTop: 14, display: "flex", gap: 20, flexWrap: "wrap", border: `1px solid ${ORANGE_MID}` }}>
            {[
              { label: "Horas totales", val: client.totalHours + "h",  color: TEXT },
              { label: "Usadas",        val: fmt(client.usedHours) + "h", color: ORANGE_DARK },
              { label: "Disponibles",   val: fmt(remaining) + "h",     color: remaining <= 5 ? "#e53935" : "#43a047" },
              ...(form.hours && !isNaN(parseFloat(form.hours))
                ? [{ label: "Quedarán", val: fmt(remaining - parseFloat(form.hours)) + "h", color: ORANGE }]
                : []),
            ].map(x => (
              <div key={x.label}>
                <div style={{ color: TEXT_MUTED, fontSize: 11 }}>{x.label}</div>
                <div style={{ color: x.color, fontWeight: 700, fontSize: 16 }}>{x.val}</div>
              </div>
            ))}
          </div>
        )}

        {error && <div style={{ color: "#e53935", fontSize: 13, marginTop: 10, background: "#fdecea", borderRadius: 8, padding: "8px 14px", border: "1px solid #f5c6c6" }}>⚠️ {error}</div>}
        {saved  && <div style={{ color: "#43a047", fontSize: 13, marginTop: 10, background: "#e8f5e9", borderRadius: 8, padding: "8px 14px", border: "1px solid #c8e6c9" }}>✅ Soporte registrado correctamente</div>}

        <button onClick={submit}
          style={{ marginTop: 18, background: ORANGE, color: "#fff", border: "none", borderRadius: 10, padding: "13px 28px", fontSize: 15, fontWeight: 700, cursor: "pointer", width: "100%" }}>
          Registrar Soporte
        </button>
      </Card>
    </div>
  );
}

// ── TAB 3: CLIENTS ───────────────────────────────────────────────────────────
function ClientsTab({ clients, setClients, logs }) {
  const [showForm, setShowForm] = useState(false);
  const [form, setForm]         = useState({ name: "", totalHours: "" });

  function addClient() {
    if (!form.name.trim() || !form.totalHours) return;
    setClients(p => [...p, {
      id: "c" + Date.now(), name: form.name.trim(),
      totalHours: parseFloat(form.totalHours), usedHours: 0, active: true,
    }]);
    setForm({ name: "", totalHours: "" });
    setShowForm(false);
  }

  function recargar(id) {
    const input = window.prompt("¿Cuántas horas agregar a la bolsa?");
    const h = parseFloat(input);
    if (!isNaN(h) && h > 0) setClients(prev => prev.map(c => c.id === id ? { ...c, totalHours: c.totalHours + h } : c));
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <button onClick={() => setShowForm(p => !p)}
        style={{ background: ORANGE, color: "#fff", border: "none", borderRadius: 10, padding: "11px 20px", fontSize: 14, fontWeight: 700, cursor: "pointer", alignSelf: "flex-start" }}>
        + Nuevo Cliente
      </button>

      {showForm && (
        <Card>
          <div style={{ color: TEXT, fontWeight: 700, marginBottom: 14 }}>Nuevo cliente</div>
          <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
            <input value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))}
              placeholder="Nombre del cliente" style={{ ...INP, flex: 2, minWidth: 160 }} />
            <input type="number" value={form.totalHours} onChange={e => setForm(p => ({ ...p, totalHours: e.target.value }))}
              placeholder="Bolsa de horas" style={{ ...INP, flex: 1, minWidth: 120 }} />
            <button onClick={addClient}
              style={{ background: ORANGE, color: "#fff", border: "none", borderRadius: 8, padding: "10px 20px", fontWeight: 700, cursor: "pointer" }}>
              Guardar
            </button>
          </div>
        </Card>
      )}

      {clients.map(c => {
        const p          = pct(c.usedHours, c.totalHours);
        const clientLogs = logs.filter(l => l.clientId === c.id);
        return (
          <Card key={c.id} style={{ borderLeft: `4px solid ${ORANGE}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", flexWrap: "wrap", gap: 10 }}>
              <div>
                <div style={{ color: TEXT, fontWeight: 700, fontSize: 15 }}>{c.name}</div>
                <div style={{ color: TEXT_MUTED, fontSize: 12, marginTop: 2 }}>{clientLogs.length} soportes registrados</div>
              </div>
              <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                <Badge text={statusLabel(p)} color={statusColor(p)} />
                <button onClick={() => recargar(c.id)}
                  style={{ background: ORANGE_LIGHT, border: `1px solid ${ORANGE_MID}`, color: ORANGE_DARK, borderRadius: 6, padding: "4px 10px", fontSize: 12, cursor: "pointer", fontWeight: 600 }}>
                  + Recargar horas
                </button>
              </div>
            </div>
            <div style={{ marginTop: 14 }}>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6, fontSize: 13 }}>
                <span style={{ color: TEXT_MUTED }}>Progreso de consumo</span>
                <span style={{ color: TEXT }}>{fmt(c.usedHours)}h / {c.totalHours}h ({p}%)</span>
              </div>
              <Bar used={c.usedHours} total={c.totalHours} height={12} />
              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <span style={{ color: TEXT_MUTED, fontSize: 12 }}>Usadas: <strong style={{ color: ORANGE_DARK }}>{fmt(c.usedHours)}h</strong></span>
                <span style={{ color: TEXT_MUTED, fontSize: 12 }}>Disponibles: <strong style={{ color: statusColor(p) }}>{fmt(c.totalHours - c.usedHours)}h</strong></span>
              </div>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

// ── TAB 4: REPORTS ───────────────────────────────────────────────────────────
function ReportsTab({ clients, logs }) {
  const [selClient,  setSelClient]  = useState("all");
  const [generating, setGenerating] = useState(false);
  const [report,     setReport]     = useState("");

  const filtered = selClient === "all" ? logs : logs.filter(l => l.clientId === selClient);
  const sorted   = [...filtered].sort((a, b) => b.date.localeCompare(a.date));

  async function generateReport() {
    setGenerating(true); setReport("");
    const clientName = selClient === "all"
      ? "todos los clientes"
      : clients.find(c => c.id === selClient)?.name;

    const summary = clients
      .filter(c => selClient === "all" || c.id === selClient)
      .map(c => {
        const cls = logs.filter(l => l.clientId === c.id);
        return `Cliente: ${c.name} | Bolsa: ${c.totalHours}h | Usadas: ${fmt(c.usedHours)}h | Disponibles: ${fmt(c.totalHours - c.usedHours)}h | Soportes: ${cls.length}`;
      }).join("\n");

    const detail = sorted.slice(0, 20).map(l => {
      const c = clients.find(x => x.id === l.clientId);
      return `- ${l.date} | ${c?.name} | ${l.ticket} | ${l.engineer} | ${l.hours}h | ${l.description}`;
    }).join("\n");

    try {
      const res = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          messages: [{
            role: "user",
            content: `Genera un reporte ejecutivo profesional en español para facturación sobre bolsas de horas de soporte para ${clientName}. Incluye resumen, estado por cliente y recomendaciones.\n\nRESUMEN:\n${summary}\n\nSUPORTES:\n${detail}`,
          }],
        }),
      });
      const json = await res.json();
      setReport(json.content?.[0]?.text || "Error al generar.");
    } catch {
      setReport("Error de conexión. Intenta de nuevo.");
    }
    setGenerating(false);
  }

  function exportCSV() {
    const rows = [
      ["Fecha", "Cliente", "Ticket", "Ingeniero", "Horas", "Descripción"],
      ...sorted.map(l => [l.date, clients.find(c => c.id === l.clientId)?.name || "", l.ticket, l.engineer, l.hours, l.description]),
    ];
    const csv = rows.map(r => r.map(v => `"${v}"`).join(",")).join("\n");
    const a   = document.createElement("a");
    a.href    = "data:text/csv;charset=utf-8," + encodeURIComponent(csv);
    a.download = "reporte_horas.csv";
    a.click();
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
      <Card>
        <div style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center" }}>
          <select value={selClient} onChange={e => setSelClient(e.target.value)} style={{ ...INP, flex: 1 }}>
            <option value="all">Todos los clientes</option>
            {clients.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <button onClick={exportCSV}
            style={{ background: ORANGE_LIGHT, border: `1px solid ${ORANGE_MID}`, color: ORANGE_DARK, borderRadius: 8, padding: "10px 16px", fontSize: 13, cursor: "pointer", fontWeight: 600 }}>
            📥 Exportar CSV
          </button>
          <button onClick={generateReport} disabled={generating}
            style={{ background: generating ? "#ddd" : ORANGE, color: "#fff", border: "none", borderRadius: 8, padding: "10px 16px", fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
            {generating ? "⏳ Generando..." : "✨ Generar con IA"}
          </button>
        </div>
      </Card>

      {/* History */}
      <Card>
        <div style={{ color: TEXT, fontWeight: 700, marginBottom: 14 }}>📋 Historial de soportes ({sorted.length})</div>
        <div style={{ overflowX: "auto" }}>
          <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
            <thead>
              <tr style={{ background: ORANGE_LIGHT, borderBottom: `2px solid ${ORANGE_MID}` }}>
                {["Fecha", "Cliente", "Ticket", "Ingeniero", "Horas", "Descripción"].map(h => (
                  <th key={h} style={{ textAlign: "left", padding: "10px 12px", color: ORANGE_DARK, fontWeight: 700, whiteSpace: "nowrap" }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {sorted.map((l, i) => {
                const c = clients.find(x => x.id === l.clientId);
                return (
                  <tr key={l.id} style={{ background: i % 2 === 0 ? "#ffffff" : BG_SECTION, borderBottom: `1px solid ${BORDER}` }}>
                    <td style={{ padding: "10px 12px", color: TEXT_MUTED, whiteSpace: "nowrap" }}>{l.date}</td>
                    <td style={{ padding: "10px 12px", color: ORANGE_DARK, fontWeight: 600, whiteSpace: "nowrap" }}>{c?.name}</td>
                    <td style={{ padding: "10px 12px", color: TEXT_MUTED }}>{l.ticket}</td>
                    <td style={{ padding: "10px 12px", color: TEXT, whiteSpace: "nowrap" }}>{l.engineer}</td>
                    <td style={{ padding: "10px 12px", color: ORANGE, fontWeight: 700, textAlign: "center" }}>{l.hours}h</td>
                    <td style={{ padding: "10px 12px", color: TEXT, maxWidth: 200, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{l.description}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Report IA */}
      {report && (
        <Card>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 12 }}>
            <div style={{ color: TEXT, fontWeight: 700 }}>📄 Reporte Generado para Facturación</div>
            <button onClick={() => navigator.clipboard?.writeText(report)}
              style={{ background: ORANGE_LIGHT, border: `1px solid ${ORANGE_MID}`, color: ORANGE_DARK, borderRadius: 6, padding: "4px 12px", fontSize: 12, cursor: "pointer" }}>
              📋 Copiar
            </button>
          </div>
          <pre style={{ color: TEXT, fontSize: 13, whiteSpace: "pre-wrap", lineHeight: 1.7, margin: 0 }}>{report}</pre>
        </Card>
      )}
    </div>
  );
}

// ── MAIN APP ──────────────────────────────────────────────────────────────────
export default function App() {
  const [tab,     setTab]     = useState(0);
  const [clients, setClients] = useState(INIT_CLIENTS);
  const [logs,    setLogs]    = useState(INIT_LOGS);
  const [loaded,  setLoaded]  = useState(false);

  // Persistence localStorage
  useEffect(() => {
    try {
      const c = localStorage.getItem("bolsa_clients");
      const l = localStorage.getItem("bolsa_logs");
      if (c) setClients(JSON.parse(c));
      if (l) setLogs(JSON.parse(l));
    } catch {}
    setLoaded(true);
  }, []);

  useEffect(() => {
    if (!loaded) return;
    localStorage.setItem("bolsa_clients", JSON.stringify(clients));
    localStorage.setItem("bolsa_logs",    JSON.stringify(logs));
  }, [clients, logs, loaded]);

  const alertCount = clients.filter(c => c.active && pct(c.usedHours, c.totalHours) >= 70).length;

  return (
    <div style={{ minHeight: "100vh", background: "#ffffff", color: TEXT, fontFamily: "system-ui, sans-serif", padding: 20 }}>
      <style>{`
        input:focus, select:focus, textarea:focus { outline: none; border-color: ${ORANGE} !important; }
        button:hover:not(:disabled) { opacity: .88; }
        * { box-sizing: border-box; }
      `}</style>

      {/* Header */}
      <div style={{ background: ORANGE, borderRadius: 16, padding: "18px 24px", marginBottom: 24, display: "flex", alignItems: "center", justifyContent: "space-between", flexWrap: "wrap", gap: 10 }}>
        <div>
          <div style={{ fontSize: 22, fontWeight: 800, color: "#fff" }}>🎫 Gestión de Bolsas de Horas</div>
          <div style={{ color: "#fff3e0", fontSize: 13, marginTop: 2 }}>Control de soporte · Capatech</div>
        </div>
        {alertCount > 0 && (
          <div style={{ background: "#fff3e0", borderRadius: 10, padding: "8px 16px", color: "#e53935", fontWeight: 700, fontSize: 13 }}>
            ⚠️ {alertCount} cliente{alertCount > 1 ? "s" : ""} con horas bajas
          </div>
        )}
      </div>

      {/* Tabs */}
      <div style={{ display: "flex", gap: 4, marginBottom: 24, background: ORANGE_LIGHT, borderRadius: 12, padding: 4, border: `1px solid ${ORANGE_MID}`, flexWrap: "wrap" }}>
        {TABS.map((t, i) => (
          <button key={t} onClick={() => setTab(i)}
            style={{ flex: 1, minWidth: 100, background: tab === i ? ORANGE : "transparent", color: tab === i ? "#fff" : ORANGE_DARK, border: "none", borderRadius: 8, padding: "10px 8px", fontSize: 12, fontWeight: tab === i ? 700 : 500, cursor: "pointer", transition: "all .2s" }}>
            {t}
          </button>
        ))}
      </div>

      {/* Content */}
      {tab === 0 && <Dashboard    clients={clients} logs={logs} />}
      {tab === 1 && <RegisterTab  clients={clients} logs={logs} setLogs={setLogs} setClients={setClients} />}
      {tab === 2 && <ClientsTab   clients={clients} setClients={setClients} logs={logs} />}
      {tab === 3 && <ReportsTab   clients={clients} logs={logs} />}
    </div>
  );
}
