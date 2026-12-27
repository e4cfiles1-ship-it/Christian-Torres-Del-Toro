import { useEffect, useRef, useState } from "react";

const URL_BASE = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const KEY = (import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY ?? import.meta.env.VITE_SUPABASE_ANON_KEY) as string | undefined;

/** The guide shows only once its backend is connected. */
export const GUIDE_READY = Boolean(URL_BASE && KEY);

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

export default function Guide({ onAction }: { onAction: (a: Action) => void }) {
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<Mode>("guide");
  const [msgs, setMsgs] = useState<Msg[]>([{ role: "assistant", text: OPENING }]);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");
  const [draft, setDraft] = useState<Draft>({});
  const [review, setReview] = useState(false);
  const [sent, setSent] = useState(false);
  const end = useRef<HTMLDivElement>(null);
  const box = useRef<HTMLTextAreaElement>(null);

  useEffect(() => { end.current?.scrollIntoView({ block: "end" }); }, [msgs, open, review, note, sent]);

  async function send() {
    const t = text.trim().slice(0, 1200);
    if (!t || busy) return;
    const log: Msg[] = [...msgs, { role: "user", text: t }];
    setMsgs(log); setText(""); setNote(""); setBusy(true); setOpen(true);
    try {
      const r = await call("guide", { mode, messages: log.length > 60 ? [...log.slice(0, 16), ...log.slice(-44)] : log, draft });
      setMsgs([...log, { role: "assistant", text: r.reply }]);
      if (r.mode === "guide" || r.mode === "involve") setMode(r.mode);
      if (r.draft) setDraft((d) => ({ ...d, ...r.draft }));
      setReview(r.review === true);
      onAction(r.action);
    } catch (e) {
      const m = (e as Error).message;
      setMsgs(msgs); setText(t);
      setNote(m === "offline" ? "The guide isn’t connected yet. Everything on the board still works." : m === "busy" ? "A lot of people are here right now. Try again in a minute." : "That didn’t go through. Your message is still here, so try again.");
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
    <aside className={open ? "guide open" : "guide"} aria-label="AI guide">
      {open && (
        <div className="guide-log">
          <div className="guide-top">
            <p>You’re talking with an AI guide. {mode === "involve" ? "Skip anything you want. Your involvement form is submitted only when you approve it. Avoid sharing sensitive personal details in chat." : ""}</p>
            <button className="plain" onClick={() => setOpen(false)}>Close</button>
          </div>
          <div aria-live="polite">
            {msgs.map((m, i) => <p key={i} className={`msg ${m.role}`}>{m.text}</p>)}
            {busy && <p className="msg assistant wait">One moment…</p>}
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
      <form className="guide-bar" onSubmit={(e) => { e.preventDefault(); send(); }}>
        <textarea id="guide-message" ref={box} rows={1} value={text} placeholder="Type a message" aria-label="Message the guide" onFocus={() => setOpen(true)} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }} />
        {text.trim() ? <button disabled={busy}>Send</button> : <button type="button" onClick={involve}>Get involved</button>}
      </form>
    </aside>
  );
}
