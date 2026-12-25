import { useCallback, useEffect, useState } from "react";
import { Palette, Send, Eye, Check, RotateCcw, Download, X, Loader2, Code2, MessageSquarePlus, ChevronLeft } from "lucide-react";
import {
  getMyDesign, resetMyDesign, createDesignRequest, getDesignRequest, sendDesignMessage,
  approveDesign, requestDesignChanges, cancelDesignRequest,
} from "../../Api/design";
import { toast } from "../ui/toast";

export const STATUS_LABEL = {
  open: "Waiting for our team",
  preview_ready: "Preview ready: your turn",
  approved: "Approved, going live",
  live: "Live",
  rejected: "Not possible",
  cancelled: "Cancelled",
};
const STATUS_STYLE = {
  open: "bg-amber-50 text-amber-700 dark:bg-amber-950/40 dark:text-amber-300",
  preview_ready: "bg-sky-50 text-sky-700 dark:bg-sky-950/40 dark:text-sky-300",
  approved: "bg-violet-50 text-violet-700 dark:bg-violet-950/40 dark:text-violet-300",
  live: "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300",
  rejected: "bg-rose-50 text-rose-700 dark:bg-rose-950/40 dark:text-rose-300",
  cancelled: "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400",
};
export const StatusPill = ({ status }) => (
  <span className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap ${STATUS_STYLE[status] || STATUS_STYLE.cancelled}`}>
    {STATUS_LABEL[status] || status}
  </span>
);

const FIELD = "w-full px-3.5 py-2.5 rounded-xl bg-white dark:bg-[#0F1115] border border-slate-200 dark:border-white/10 text-base sm:text-sm";
const BTN = "inline-flex items-center justify-center gap-1.5 px-4 min-h-10 rounded-xl text-xs font-bold cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed";

export function Thread({ messages }) {
  return (
    <ul className="space-y-2.5" aria-label="Conversation">
      {messages.map((m, i) => (
        <li key={i} className={m.from === "system" ? "text-center" : m.from === "seller" ? "flex justify-end" : "flex justify-start"}>
          {m.from === "system" ? (
            <span className="text-[11px] text-slate-400">{m.text}</span>
          ) : (
            <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm ${m.from === "seller" ? "bg-[#D9532F] text-white" : "bg-slate-100 dark:bg-white/10"}`}>
              <p className={`text-[10px] font-bold mb-0.5 ${m.from === "seller" ? "text-white/70" : "text-slate-400"}`}>
                {m.from === "seller" ? "You" : m.authorName || "NEO team"}
              </p>
              {m.text && <p className="whitespace-pre-wrap break-words">{m.text}</p>}
              {m.cssSource && (
                <pre className="mt-2 p-2 rounded-lg bg-black/20 text-[11px] overflow-x-auto max-h-40"><code>{m.cssSource}</code></pre>
              )}
            </div>
          )}
        </li>
      ))}
    </ul>
  );
}

function Guide({ guide }) {
  if (!guide) return null;
  return (
    <details className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 text-sm">
      <summary className="font-bold cursor-pointer flex items-center gap-2"><Code2 size={16} /> Variables and hooks for your developer</summary>
      <div className="mt-4 space-y-4 text-xs text-slate-600 dark:text-slate-300">
        <p>Your developer can write CSS that targets the hooks below. Send it to us in a request and we will review and publish it. Nothing goes live without your approval.</p>
        <div>
          <p className="font-bold mb-1">Variables</p>
          <ul className="space-y-1">
            {(guide.tokens || []).map((t) => (
              <li key={t.name}><code className="font-mono text-[#D9532F]">{t.cssVar}</code> <span className="text-slate-400">({t.label}; {t.hint})</span></li>
            ))}
          </ul>
        </div>
        <div>
          <p className="font-bold mb-1">Hooks</p>
          <ul className="space-y-1">
            {(guide.slots || []).map((s) => (
              <li key={s.name}><code className="font-mono text-[#D9532F]">{s.selector}</code> <span className="text-slate-400">{s.description}</span></li>
            ))}
          </ul>
        </div>
        {guide.rules?.length > 0 && (
          <div>
            <p className="font-bold mb-1">Rules</p>
            <ul className="list-disc pl-4 space-y-1">{guide.rules.map((r, i) => <li key={i}>{r}</li>)}</ul>
          </div>
        )}
      </div>
    </details>
  );
}

export default function StoreDesign() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [view, setView] = useState("list"); // list | new | thread
  const [request, setRequest] = useState(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [css, setCss] = useState("");
  const [showCss, setShowCss] = useState(false);
  const [reply, setReply] = useState("");

  const load = useCallback(() => getMyDesign().then((d) => { setData(d); setError(""); }).catch((e) => setError(e?.message || "Could not load design settings")), []);
  useEffect(() => { load(); }, [load]);

  const run = async (fn, okMessage) => {
    setBusy(true);
    try {
      const result = await fn();
      if (okMessage) toast.success(okMessage);
      return result;
    } catch (e) {
      toast.error(e?.message || "Something went wrong");
      return null;
    } finally {
      setBusy(false);
    }
  };

  const open = async (id) => {
    const r = await run(() => getDesignRequest(id));
    if (r) { setRequest(r); setView("thread"); }
  };

  if (error) return <p className="text-sm text-rose-500" role="alert">{error}</p>;
  if (!data) return <div className="h-64 skeleton rounded-3xl" />;

  const previewUrl = (id) => `${window.location.origin}/s/${data.slug}?preview=${id}`;
  const exportDesign = () => {
    const blob = new Blob([JSON.stringify({ tokens: data.design.tokens, css: data.design.cssSource }, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `${data.slug}-design.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const submitNew = async (e) => {
    e.preventDefault();
    const r = await run(() => createDesignRequest(message, css), "Request sent. We will reply here.");
    if (r) { setMessage(""); setCss(""); setShowCss(false); setRequest(r); setView("thread"); load(); }
  };

  const update = (r) => { if (r) { setRequest(r); load(); } };

  return (
    <section className="space-y-5" aria-labelledby="store-design-title">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h3 id="store-design-title" className="font-bold flex items-center gap-2"><Palette size={18} className="text-[#D9532F]" /> Store design</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {data.design.isDefault ? "Your store uses the standard NEO look." : `Custom design is live (version ${data.design.version}).`}
          </p>
        </div>
        {view === "list" && (
          <button onClick={() => setView("new")} className={`${BTN} bg-[#D9532F] text-white`}><MessageSquarePlus size={15} /> Request a design change</button>
        )}
      </div>

      {view === "list" && (
        <>
          {data.requests.length === 0 ? (
            <p className="text-sm text-slate-500 rounded-2xl border border-dashed border-slate-300 dark:border-white/15 p-6 text-center">
              No requests yet. Tell us the colours, fonts or layout you want and we will prepare a preview for you.
            </p>
          ) : (
            <ul className="space-y-2">
              {data.requests.map((r) => (
                <li key={r._id}>
                  <button onClick={() => open(r._id)} className="w-full text-left p-3.5 rounded-2xl border border-slate-200 dark:border-white/10 hover:border-[#D9532F] flex items-center justify-between gap-3 cursor-pointer">
                    <span className="min-w-0">
                      <span className="block text-sm font-semibold truncate">{r.lastMessage?.text || "Design request"}</span>
                      <span className="block text-[11px] text-slate-400">{new Date(r.updatedAt).toLocaleString()}</span>
                    </span>
                    <StatusPill status={r.status} />
                  </button>
                </li>
              ))}
            </ul>
          )}
          <div className="flex flex-wrap gap-2">
            {!data.design.isDefault && (
              <>
                <button disabled={busy} onClick={async () => { if (window.confirm("Go back to the standard NEO design?") && await run(() => resetMyDesign(), "Back to the default design")) load(); }} className={`${BTN} border border-slate-200 dark:border-white/15`}><RotateCcw size={14} /> Reset to default</button>
                <button onClick={exportDesign} className={`${BTN} border border-slate-200 dark:border-white/15`}><Download size={14} /> Export design</button>
              </>
            )}
            <a href={`/s/${data.slug}`} target="_blank" rel="noopener noreferrer" className={`${BTN} border border-slate-200 dark:border-white/15`}><Eye size={14} /> View my store</a>
          </div>
          <Guide guide={data.guide} />
        </>
      )}

      {view === "new" && (
        <form onSubmit={submitNew} className="space-y-3">
          <button type="button" onClick={() => setView("list")} className="text-xs font-bold text-slate-500 flex items-center gap-1 cursor-pointer"><ChevronLeft size={14} /> Back</button>
          <label className="block text-xs font-bold text-slate-500" htmlFor="design-message">What would you like to change?</label>
          <textarea id="design-message" required minLength={5} maxLength={2000} rows={5} value={message} onChange={(e) => setMessage(e.target.value)}
            placeholder="e.g. Dark green and gold, sharp corners, serif font, 3 products per row" className={FIELD} />
          <button type="button" onClick={() => setShowCss((v) => !v)} className="text-xs font-bold text-[#D9532F] cursor-pointer">
            {showCss ? "Remove developer CSS" : "My developer has CSS to share (optional)"}
          </button>
          {showCss && (
            <textarea aria-label="Developer CSS" rows={8} maxLength={20000} value={css} onChange={(e) => setCss(e.target.value)}
              placeholder={"[data-slot=\"product-card\"] {\n  border: 2px solid #1f7a4d;\n}"} className={`${FIELD} font-mono text-xs`} spellCheck={false} />
          )}
          <button disabled={busy} className={`${BTN} bg-[#D9532F] text-white`}>{busy ? <Loader2 size={14} className="animate-spin" /> : <Send size={14} />} Send request</button>
        </form>
      )}

      {view === "thread" && request && (
        <div className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <button onClick={() => { setView("list"); setRequest(null); load(); }} className="text-xs font-bold text-slate-500 flex items-center gap-1 cursor-pointer"><ChevronLeft size={14} /> All requests</button>
            <StatusPill status={request.status} />
          </div>
          <div className="rounded-2xl border border-slate-200 dark:border-white/10 p-4 max-h-[28rem] overflow-y-auto"><Thread messages={request.messages} /></div>

          {request.hasProposal && ["preview_ready", "approved"].includes(request.status) && (
            <a href={previewUrl(request._id)} target="_blank" rel="noopener noreferrer" className={`${BTN} bg-[#121417] text-white w-full sm:w-auto`}><Eye size={15} /> Open preview of my store</a>
          )}

          {request.status === "preview_ready" && (
            <div className="flex flex-wrap gap-2">
              <button disabled={busy} onClick={async () => update(await run(() => approveDesign(request._id), "Approved. We will publish it shortly."))} className={`${BTN} bg-emerald-600 text-white`}><Check size={15} /> Approve this design</button>
              <button disabled={busy} onClick={async () => {
                const text = window.prompt("What should change?");
                if (text && text.trim().length >= 3) update(await run(() => requestDesignChanges(request._id, text.trim())));
              }} className={`${BTN} border border-slate-200 dark:border-white/15`}>Ask for changes</button>
            </div>
          )}

          {["open", "preview_ready", "approved"].includes(request.status) && (
            <form className="flex gap-2" onSubmit={async (e) => { e.preventDefault(); if (!reply.trim()) return; const r = await run(() => sendDesignMessage(request._id, reply.trim())); if (r) { setReply(""); update(r); } }}>
              <input value={reply} onChange={(e) => setReply(e.target.value)} maxLength={2000} aria-label="Message" placeholder="Write a message" className={FIELD} />
              <button disabled={busy || !reply.trim()} className={`${BTN} bg-[#D9532F] text-white`} aria-label="Send message"><Send size={15} /></button>
              <button type="button" disabled={busy} onClick={async () => { if (window.confirm("Cancel this request?")) update(await run(() => cancelDesignRequest(request._id))); }} className={`${BTN} border border-slate-200 dark:border-white/15`} aria-label="Cancel request"><X size={15} /></button>
            </form>
          )}
        </div>
      )}
    </section>
  );
}
