import data from "./data/lessons.json";

interface Row { t?: string; label?: string; text: string }
interface Lesson { title?: string; idea?: string; steps: Row[]; more: Row[]; night: Row[]; prep: string }
const lessons = data as Record<string, Lesson[]>;

/** The whole class day for one square, from the packet: the clock, the night work and the prep. */
export default function Plan({ id }: { id: string }) {
  return <>{(lessons[id] ?? []).map((l, i) => (
    <section className="plan" key={i}>
      {l.title && <h4>{l.title}</h4>}
      {l.idea && <p className="idea">{l.idea}</p>}
      {l.steps.length > 0 && <ol>{l.steps.map((r, j) => <li key={j} className={/^\d/.test(r.t ?? "") ? undefined : "phase"}><time>{r.t}</time><p>{r.label && <b>{r.label}</b>}{r.text}</p></li>)}</ol>}
      {l.more.map((r) => <p className="extra" key={r.label}><b>{r.label}</b>{r.text}</p>)}
      {l.night.map((r) => <p className="extra" key={r.text}><b>At night{r.label && r.label !== "Free" ? `, ${r.label}` : ""}</b>{r.text}</p>)}
      {l.prep && <p className="extra"><b>What I get ready</b>{l.prep}</p>}
    </section>
  ))}</>;
}

/** The same page as plain text, so the chat knows the square the visitor is looking at. */
export const planText = (id: string) => (lessons[id] ?? []).map((l) => [l.title, l.idea, ...l.steps.map((r) => `${r.t} ${r.label ?? ""} ${r.text}`), ...l.more.map((r) => `${r.label}: ${r.text}`), ...l.night.map((r) => `At night: ${r.text}`)].filter(Boolean).join("\n")).join("\n\n");
