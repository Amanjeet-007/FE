import { useCallback, useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { ShieldCheck, Users, Palette, LayoutDashboard, Check, X, Loader2, Eye, Send, Rocket, Search } from "lucide-react";
import useSession from "../hooks/useSession";
import { toast } from "../components/ui/toast";
import { StatusPill, Thread } from "../components/store/StoreDesign";
import {
  adminStats, adminSellers, adminSetSellerStatus, adminSetPlan, adminDesignRequests, adminDesignRequest,
  adminReply, adminSaveProposal, adminPublish, adminRejectRequest,
} from "../Api/design";

const TABS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "sellers", label: "Sellers", icon: Users },
  { id: "designs", label: "Design requests", icon: Palette },
];
const FIELD = "w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/10 text-base sm:text-sm";
const BTN = "inline-flex items-center justify-center gap-1.5 px-3.5 min-h-10 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";
const SELLER_STYLE = {
  pending: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  approved: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  rejected: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
};

const TOKEN_FIELDS = [
  ["brand", "Brand colour", "color"], ["brandText", "Text on brand", "color"], ["bg", "Page background", "color"],
  ["surface", "Cards / header", "color"], ["text", "Text", "color"], ["muted", "Muted text", "color"], ["border", "Border", "color"],
];

function Overview() {
  const [data, setData] = useState(null);
  useEffect(() => { adminStats().then(setData).catch(() => setData({ error: true })); }, []);
  if (!data) return <div className="h-40 skeleton rounded-3xl" />;
  if (data.error) return <p className="text-sm text-rose-500" role="alert">Could not load statistics.</p>;
  const stats = data.stats || data;
  const items = Object.entries(stats).filter(([, v]) => typeof v === "number" || typeof v === "string");
  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {items.map(([k, v]) => (
        <div key={k} className="p-4 rounded-2xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10">
          <p className="text-[11px] font-bold uppercase text-slate-400">{k.replace(/([A-Z])/g, " $1")}</p>
          <p className="text-2xl font-bold mt-1">{v}</p>
        </div>
      ))}
    </div>
  );
}

function Sellers() {
  const [status, setStatus] = useState("pending");
  const [q, setQ] = useState("");
  const [data, setData] = useState(null);
  const [busyId, setBusyId] = useState("");
  const load = useCallback(() => adminSellers({ status: status || undefined, q: q || undefined }).then(setData).catch((e) => toast.error(e?.message || "Could not load sellers")), [status, q]);
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const decide = async (s, next) => {
    const note = next === "rejected" ? window.prompt("Reason (shown to the seller later)", "") : "";
    if (note === null) return;
    setBusyId(s._id);
    try {
      await adminSetSellerStatus(s._id, next, note);
      toast.success(next === "approved" ? `${s.shopName} approved` : `${s.shopName} rejected`);
      load();
    } catch (e) { toast.error(e?.message || "Failed"); } finally { setBusyId(""); }
  };
  const plan = async (s) => {
    const months = window.prompt("Pro plan for how many months? (0 = back to free)", "1");
    if (months === null) return;
    const m = Number(months);
    try {
      await adminSetPlan(m === 0 ? { slug: s.slug, plan: "free" } : { slug: s.slug, plan: "pro", months: m });
      toast.success("Plan updated");
      load();
    } catch (e) { toast.error(e?.message || "Failed"); }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2 items-center">
        {["pending", "approved", "rejected", ""].map((s) => (
          <button key={s || "all"} onClick={() => setStatus(s)} aria-pressed={status === s}
            className={`${BTN} ${status === s ? "bg-[#D9532F] text-white" : "border border-slate-200 dark:border-white/15"}`}>
            {s ? s[0].toUpperCase() + s.slice(1) : "All"}{data?.counts?.[s] != null && s ? ` (${data.counts[s]})` : ""}
          </button>
        ))}
        <div className="relative grow sm:grow-0 sm:w-64 sm:ml-auto">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input type="search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search sellers" placeholder="Shop, owner, email, phone" className={`${FIELD} pl-9`} />
        </div>
      </div>
      {!data ? <div className="h-40 skeleton rounded-3xl" /> : data.sellers.length === 0 ? (
        <p className="text-sm text-slate-500 text-center p-8 rounded-2xl border border-dashed border-slate-300 dark:border-white/15">No sellers here.</p>
      ) : (
        <ul className="space-y-2">
          {data.sellers.map((s) => (
            <li key={s._id} className="p-4 rounded-2xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 flex flex-wrap items-center gap-3 justify-between">
              <div className="min-w-0">
                <p className="font-bold truncate">{s.shopName} <span className={`ml-1 px-2 py-0.5 rounded-full text-[10px] ${SELLER_STYLE[s.status]}`}>{s.status}</span>
                  {s.plan === "pro" && <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-violet-50 text-violet-700">Pro</span>}
                  {s.customDesign && <span className="ml-1 px-2 py-0.5 rounded-full text-[10px] bg-sky-50 text-sky-700">Custom design</span>}</p>
                <p className="text-xs text-slate-500 truncate">{s.ownerName} · {s.email} · {s.phone}</p>
                <p className="text-[11px] text-slate-400 truncate">{s.category}{s.slug && <> · <Link className="hover:text-[#D9532F]" to={`/s/${s.slug}`}>/s/{s.slug}</Link></>}{!s.hasLocation && " · no map location"}</p>
                {s.reviewNote && <p className="text-[11px] text-slate-400 mt-0.5">Note: {s.reviewNote}</p>}
              </div>
              <div className="flex flex-wrap gap-2">
                {s.status !== "approved" && <button disabled={busyId === s._id} onClick={() => decide(s, "approved")} className={`${BTN} bg-emerald-600 text-white`}><Check size={14} /> Approve</button>}
                {s.status !== "rejected" && <button disabled={busyId === s._id} onClick={() => decide(s, "rejected")} className={`${BTN} border border-rose-300 text-rose-600`}><X size={14} /> {s.status === "approved" ? "Suspend" : "Reject"}</button>}
                {s.status === "approved" && s.slug && <button onClick={() => plan(s)} className={`${BTN} border border-slate-200 dark:border-white/15`}>Plan</button>}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

function ProposalEditor({ request, current, onSaved }) {
  const seed = request.proposal || current || { tokens: {}, cssSource: "" };
  const [tokens, setTokens] = useState(seed.tokens || {});
  const [cssSource, setCssSource] = useState(seed.cssSource || "");
  const [errors, setErrors] = useState([]);
  const [busy, setBusy] = useState(false);
  const setTok = (k, v) => setTokens((t) => ({ ...t, [k]: v }));

  const save = async () => {
    setBusy(true); setErrors([]);
    try {
      const clean = Object.fromEntries(Object.entries(tokens).filter(([, v]) => v !== "" && v != null));
      if (clean.radius != null) clean.radius = Number(clean.radius);
      if (clean.columns != null) clean.columns = Number(clean.columns);
      const r = await adminSaveProposal(request._id, { tokens: clean, cssSource });
      toast.success("Preview sent to the seller");
      onSaved(r);
    } catch (e) {
      setErrors(e?.errors?.length ? e.errors : [e?.message || "Could not save"]);
    } finally { setBusy(false); }
  };

  return (
    <div className="space-y-3 rounded-2xl border border-slate-200 dark:border-white/10 p-4">
      <p className="font-bold text-sm">Proposal</p>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {TOKEN_FIELDS.map(([key, label]) => (
          <label key={key} className="text-[11px] font-bold text-slate-500 flex flex-col gap-1">
            {label}
            <span className="flex items-center gap-1.5">
              <input type="color" aria-label={`${label} picker`} value={/^#[0-9a-f]{6}$/i.test(tokens[key] || "") ? tokens[key] : "#ffffff"} onChange={(e) => setTok(key, e.target.value)} className="w-9 h-9 rounded shrink-0 cursor-pointer" />
              <input aria-label={label} value={tokens[key] || ""} onChange={(e) => setTok(key, e.target.value)} placeholder="default" className={`${FIELD} font-mono`} />
            </span>
          </label>
        ))}
        <label className="text-[11px] font-bold text-slate-500 flex flex-col gap-1">Corner radius (0 to 32)
          <input aria-label="Corner radius" type="number" min="0" max="32" value={tokens.radius ?? ""} onChange={(e) => setTok("radius", e.target.value)} className={FIELD} />
        </label>
        <label className="text-[11px] font-bold text-slate-500 flex flex-col gap-1">Font
          <select aria-label="Font" value={tokens.font || ""} onChange={(e) => setTok("font", e.target.value)} className={FIELD}>
            <option value="">default</option><option>modern</option><option>serif</option><option>rounded</option><option>mono</option>
          </select>
        </label>
        <label className="text-[11px] font-bold text-slate-500 flex flex-col gap-1">Columns (2 to 5)
          <input aria-label="Columns" type="number" min="2" max="5" value={tokens.columns ?? ""} onChange={(e) => setTok("columns", e.target.value)} className={FIELD} />
        </label>
      </div>
      <label className="text-[11px] font-bold text-slate-500 flex flex-col gap-1">Custom CSS (checked and scoped to this store automatically)
        <textarea aria-label="Custom CSS" rows={8} value={cssSource} onChange={(e) => setCssSource(e.target.value)} spellCheck={false} className={`${FIELD} font-mono text-xs`} />
      </label>
      {errors.length > 0 && (
        <ul role="alert" className="text-xs text-rose-600 bg-rose-50 dark:bg-rose-950/30 rounded-xl p-3 list-disc pl-6 space-y-0.5">
          {errors.map((er, i) => <li key={i}>{typeof er === "string" ? er : JSON.stringify(er)}</li>)}
        </ul>
      )}
      <button disabled={busy} onClick={save} className={`${BTN} bg-[#D9532F] text-white`}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Eye size={14} />} Save and send preview</button>
    </div>
  );
}

function DesignRequests() {
  const [status, setStatus] = useState("");
  const [list, setList] = useState(null);
  const [detail, setDetail] = useState(null);
  const [reply, setReply] = useState("");
  const [busy, setBusy] = useState(false);
  const load = useCallback(() => adminDesignRequests({ status: status || undefined }).then(setList).catch((e) => toast.error(e?.message || "Could not load requests")), [status]);
  useEffect(() => { load(); }, [load]);

  const open = async (id) => {
    try { setDetail(await adminDesignRequest(id)); } catch (e) { toast.error(e?.message || "Could not open request"); }
  };
  const act = async (fn, ok) => {
    setBusy(true);
    try { const r = await fn(); if (ok) toast.success(ok); return r; } catch (e) { toast.error(e?.message || "Failed"); return null; } finally { setBusy(false); }
  };
  const apply = (request) => { if (request) { setDetail((d) => ({ ...d, request })); load(); } };

  if (detail) {
    const r = detail.request;
    const active = ["open", "preview_ready", "approved"].includes(r.status);
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button onClick={() => { setDetail(null); load(); }} className="text-xs font-bold text-slate-500 cursor-pointer">&larr; All requests</button>
          <p className="font-bold truncate">{r.shopName}</p>
          <StatusPill status={r.status} />
        </div>
        <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 max-h-96 overflow-y-auto"><Thread messages={r.messages} /></div>
        {active && (
          <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!reply.trim()) return; const x = await act(() => adminReply(r._id, reply.trim())); if (x) { setReply(""); apply(x); } }}>
            <input aria-label="Reply" value={reply} onChange={(e) => setReply(e.target.value)} placeholder="Reply to the seller" className={FIELD} />
            <button disabled={busy || !reply.trim()} className={`${BTN} bg-[#D9532F] text-white`} aria-label="Send reply"><Send size={15} /></button>
          </form>
        )}
        {active && <ProposalEditor key={r.proposal?.updatedAt || "new"} request={r} current={detail.current} onSaved={apply} />}
        <div className="flex flex-wrap gap-2">
          {r.hasProposal && <a href={`/s/${r.slug}?preview=${r._id}`} target="_blank" rel="noopener noreferrer" className={`${BTN} border border-slate-200 dark:border-white/15`}><Eye size={14} /> Open preview</a>}
          {r.status === "approved" && <button disabled={busy} onClick={async () => { const x = await act(() => adminPublish(r._id), "Published"); if (x) apply(x.request); }} className={`${BTN} bg-emerald-600 text-white`}><Rocket size={14} /> Publish to the live store</button>}
          {active && <button disabled={busy} onClick={async () => { const t = window.prompt("Why can't we do this? (shown to the seller)", ""); if (t !== null) apply(await act(() => adminRejectRequest(r._id, t))); }} className={`${BTN} border border-rose-300 text-rose-600`}>Decline request</button>}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {["", "open", "preview_ready", "approved", "live", "rejected", "cancelled"].map((s) => (
          <button key={s || "all"} onClick={() => setStatus(s)} aria-pressed={status === s} className={`${BTN} ${status === s ? "bg-[#D9532F] text-white" : "border border-slate-200 dark:border-white/15"}`}>
            {s ? s.replace("_", " ") : "All"}{list?.counts?.[s] != null && s ? ` (${list.counts[s]})` : ""}
          </button>
        ))}
      </div>
      {!list ? <div className="h-40 skeleton rounded-3xl" /> : list.requests.length === 0 ? (
        <p className="text-sm text-slate-500 text-center p-8 rounded-2xl border border-dashed border-slate-300 dark:border-white/15">No design requests.</p>
      ) : (
        <ul className="space-y-2">
          {list.requests.map((r) => (
            <li key={r._id}>
              <button onClick={() => open(r._id)} className="w-full text-left p-4 rounded-2xl bg-white dark:bg-[#181B20] border border-slate-200/80 dark:border-white/10 hover:border-[#D9532F] flex items-center justify-between gap-3 cursor-pointer">
                <span className="min-w-0">
                  <span className="block font-bold truncate">{r.shopName}</span>
                  <span className="block text-xs text-slate-500 truncate">{r.lastMessage?.text}</span>
                  <span className="block text-[11px] text-slate-400">{new Date(r.updatedAt).toLocaleString()}</span>
                </span>
                <StatusPill status={r.status} />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default function Admin() {
  const { getSession } = useSession();
  const user = getSession();
  const [tab, setTab] = useState("overview");
  if (user?.role !== "admin") return <Navigate to="/" replace />;

  return (
    <div className="min-h-screen bg-[#FAF9F6] dark:bg-[#0F1115] text-slate-900 dark:text-white">
      <header className="bg-white dark:bg-[#181B20] border-b border-slate-200/80 dark:border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between gap-3">
          <h1 className="font-bold flex items-center gap-2"><ShieldCheck size={20} className="text-[#D9532F]" /> NEO Admin</h1>
          <Link to="/" className="text-xs font-bold text-slate-500 hover:text-[#D9532F]">Back to store</Link>
        </div>
      </header>
      <main className="max-w-6xl mx-auto px-4 sm:px-6 py-6 space-y-5">
        <nav className="flex gap-2 overflow-x-auto" aria-label="Admin sections">
          {TABS.map(({ id, label, icon: Icon }) => (
            <button key={id} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}
              className={`${BTN} shrink-0 ${tab === id ? "bg-[#121417] text-white dark:bg-white dark:text-slate-900" : "border border-slate-200 dark:border-white/15"}`}>
              <Icon size={15} /> {label}
            </button>
          ))}
        </nav>
        {tab === "overview" && <Overview />}
        {tab === "sellers" && <Sellers />}
        {tab === "designs" && <DesignRequests />}
      </main>
    </div>
  );
}
