import { useEffect, useRef, useState } from "react";
import { SCENARIO_IDS, WORK_IDS } from "../supabase/functions/_shared/knowledge.ts";
import { RULES } from "../supabase/functions/_shared/rules.ts";

const URL_BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

type Reply = { reply: string; mode?: Mode; action: Action; draft?: Draft; review?: boolean };
type Sample = { json: (input: { role: "user" | "assistant"; content: string }[], o: { cache: false }) => Promise<unknown> };
type Ask = (mode: Mode, log: Msg[], draft: Draft, looking: string) => Promise<Reply>;
export interface GuideLink { ask: Ask; canSave: boolean }

const FACE = `${import.meta.env.BASE_URL}chat/ai-chris.jpg`;
const NOTHING: Action = { square: null, work: null, scenario: null, share: null };
const FORMAT = `Reply with only one JSON object: {"reply": string, "action": {"square": 0-39 or null, "work": a work id or null, "scenario": a scenario id or null, "share": true, false or null}}. "reply" is what the visitor reads: plain text, no Markdown. A first name is fine; do not ask for contact details. If they want to help, answer their questions and tell them to write to chris2cheese@aol.com.`;

/** Asks Claude from inside a published Claude page, on the visitor's own account. */
const viaClaude = (sample: Sample): Ask => async (_mode, log, _draft, looking) => {
  const turns = log.slice(1).slice(-20).map((m) => ({ role: m.role, content: m.text.slice(0, 2000) }));
  while (turns.length && turns[0].role === "assistant") turns.shift();
  let out: { reply?: unknown; action?: Partial<Action> };
  try {
    out = (await sample.json([{ role: "user", content: `${RULES}\n\n${FORMAT}\n\nTHE SQUARE OPEN ON THE VISITOR'S SCREEN (use it only if they ask about it)\n${looking}\n\nThe visitor's conversation starts now.` }, ...turns], { cache: false })) as typeof out;
  } catch (e) {
    const code = (e as { code?: string }).code;
    throw new Error(code === "rate_limited" ? "busy" : ["not_granted", "sampling_disabled", "not_declared", "capability_disabled", "capability_removed"].includes(code ?? "") ? "offline" : "failed");
  }
  if (typeof out?.reply !== "string" || !out.reply.trim()) throw new Error("failed");
  const a = out.action ?? {};
  const scenario = SCENARIO_IDS.includes(a.scenario ?? "") ? a.scenario! : null;
  const square = !scenario && Number.isInteger(a.square) && a.square! >= 0 && a.square! < 40 ? a.square! : null;
  const work = !scenario && square === null && WORK_IDS.includes(a.work ?? "") ? a.work! : null;
  return { reply: out.reply.slice(0, 3000), action: { ...NOTHING, scenario, square, work, share: scenario && typeof a.share === "boolean" ? a.share : null } };
};

/** The guide shows only where something can answer: Supabase first, then a Claude page. */
export function useGuide(): GuideLink | null {
  const [link, setLink] = useState<GuideLink | null>(() => (URL_BASE && KEY ? { canSave: true, ask: (mode, messages, draft) => call("guide", { mode, messages, draft }) } : null));
  useEffect(() => {
    const claude = (window as { claude?: { use?: (n: string) => Promise<unknown> } }).claude;
    if (link || !claude?.use) return;
    let on = true;
    claude.use("sample").then((s) => { if (on && s) setLink({ canSave: false, ask: viaClaude(s as Sample) }); }).catch(() => {});
    return () => { on = false; };
  }, [link]);
  return link;
}

export interface Msg { role: "user" | "assistant"; text: string }
export type Mode = "guide" | "involve";
export type Draft = Partial<Record<"name" | "email" | "phone" | "work" | "offer" | "connections", string>> & { updates?: boolean };
export interface Action { square: number | null; work: string | null; scenario: string | null; share: boolean | null }

/** Where people write to change or delete what they sent. */
const CONTACT = "chris2cheese@aol.com";

const FIELDS: [keyof Omit<Draft, "updates">, string][] = [["name", "Name"], ["email", "Email"], ["phone", "Phone"], ["work", "Work"], ["offer", "How you want to help"], ["connections", "Connections"]];

const OPENING = "Thank you for taking a moment to care.\n\nI have something truly unique in my heart and I can’t wait to share it with you.\n\nMay I have your name?";
const INVOLVE = "How would you like to help us build up our future?";

async function call(fn: string, body: unknown) {
  if (!URL_BASE || !KEY) throw new Error("offline");
  const r = await fetch(`${URL_BASE}/functions/v1/${fn}`, { method: "POST", headers: { "Content-Type": "application/json", apikey: KEY, Authorization: `Bearer ${KEY}` }, body: JSON.stringify(body) });
  if (!r.ok) throw new Error(r.status === 429 ? "busy" : "failed");
  return r.json();
}

export default function Guide({ guide, onAction, looking }: { guide: GuideLink; onAction: (a: Action) => void; looking: string }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("guide");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: OPENING }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Draft>({});
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  useEffect(() => { document.documentElement.classList.add("has-guide"); return () => document.documentElement.classList.remove("has-guide"); }, []);
  useEffect(() => {
    const show = () => { setOpen(true); box.current?.focus({ preventScroll: true }); };
    addEventListener("open-ai-chris", show);
    return () => removeEventListener("open-ai-chris", show);
  }, []);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open, review, note, sent]);

  async function send() {
    const t = text.trim().slice(0, 1200);
    if (!t || busy) return;
    const log: Msg[] = [...msgs, { role: "user", text: t }];
    setMsgs(log); setText(""); setNote(""); setBusy(true); setOpen(true);
    try {
      const r = await guide.ask(mode, log.length > 60 ? [...log.slice(0, 16), ...log.slice(-44)] : log, draft, looking);
      setMsgs([...log, { role: "assistant", text: r.reply }]);
      if (r.mode === "guide" || r.mode === "involve") setMode(r.mode);
      if (r.draft) setDraft((d) => ({ ...d, ...r.draft }));
      setReview(r.review === true);
      onAction(r.action);
    } catch (e) {
      const m = (e as Error).message;
      setMsgs(msgs); setText(t);
      setNote(m === "offline" ? "The chat isn’t available on this account. Everything on the board still works." : m === "busy" ? "A lot of people are here right now. Try again in a minute." : "That didn’t go through. Your message is still here, so try again.");
    } finally { setBusy(false); box.current?.focus(); }
  }

  function involve() {
    setOpen(true);
    if (mode !== "involve") { setMode("involve"); setMsgs((m) => [...m, { role: "assistant", text: INVOLVE }]); }
    box.current?.focus();
  }

  async function save() {
    setBusy(true); setNote("");
    try {
      const r = await call("involve", { draft, consent: true });
      if (!r.saved) throw new Error("failed");
      setReview(false); setSent(true); setDraft({});
    } catch (e) {
      setNote((e as Error).message === "offline" ? "The guide isn’t connected yet, so nothing was saved." : "Nothing was saved. Try again in a minute.");
    } finally { setBusy(false); }
  }

  return (
    <aside className={open ? "guide open" : "guide"} aria-label="AI Chris">
      {open && (
        <div className="guide-log">
          <div className="guide-top">
            <img src={FACE} alt="" width={56} height={56} />
            <p><b>AI Chris</b> The AI version of me, built from my words. {mode === "involve" ? "Skip anything you want. Your involvement form is submitted only when you approve it. Avoid sharing sensitive personal details in chat." : ""}</p>
            <button className="plain" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div aria-live="polite">
            {msgs.map((m, i) => m.role === "user" ? <p key={i} className="msg user">{m.text}</p> : <div key={i} className="from-chris"><img src={FACE} alt="AI Chris" width={36} height={36} /><p className="msg assistant">{m.text}</p></div>)}
            {busy && <p className="msg assistant wait">Thinking…</p>}
          </div>
          {review && (
            <form className="review" onSubmit={(e) => { e.preventDefault(); save(); }}>
              <h3>Is this right?</h3>
              {FIELDS.map(([k, l]) => (
                <label key={k}>{l}<input value={draft[k] ?? ""} maxLength={400} onChange={(e) => setDraft({ ...draft, [k]: e.target.value })} /></label>
              ))}
              <label className="check"><input type="checkbox" checked={!!draft.updates} onChange={(e) => setDraft({ ...draft, updates: e.target.checked })} />Send me news about how we build up our future</label>
              <p className="fine">Your approved form is sent to the project database. To request a change or deletion, write to {CONTACT}.</p>
              <div className="row"><button disabled={busy}>Yes, save this</button><button type="button" className="plain" onClick={() => { setReview(false); setDraft({}); }}>Delete it</button></div>
            </form>
          )}
          {sent && <p className="msg assistant">Saved. Thank you.</p>}
          {note && <p className="note" role="status">{note}</p>}
          <div ref={end} />
        </div>
      )}
      <form className={open ? "guide-bar" : "guide-bar with-face"} onSubmit={(e) => { e.preventDefault(); send(); }}>
        {!open && <button type="button" className="face" aria-label="Open AI Chris" onClick={() => { setOpen(true); box.current?.focus(); }}><img src={FACE} alt="" width={48} height={48} /></button>}
        <textarea id="guide-message" ref={box} rows={1} value={text} placeholder="Ask AI Chris" aria-label="Message AI Chris" onFocus={() => setOpen(true)} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        {text.trim() || !guide.canSave ? <button disabled={busy || !text.trim()}>Send</button> : <button type="button" onClick={involve}>Get involved</button>}
      </form>
    </aside>
  );
}
