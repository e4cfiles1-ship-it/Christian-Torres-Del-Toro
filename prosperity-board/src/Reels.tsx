import { useState } from "react";
import data from "./data/reels.json";

/** Christian's four-reel engine for Chance. One pull a landing: no locks, no rerolls. */
export default function Reels() {
  const [hit, setHit] = useState<string[] | null>(null);
  const pull = () => setHit(data.reels.map((r) => r.items[Math.floor(Math.random() * r.items.length)]));
  return (
    <div className="reels">
      <dl aria-live="polite">{data.reels.map((r, i) => <div key={r.name}><dt>{r.name}</dt><dd>{hit ? hit[i] : "?"}</dd></div>)}</dl>
      {hit ? <ul>{data.audit.map((q) => <li key={q}>{q}</li>)}</ul> : <button onClick={pull}>Pull</button>}
    </div>
  );
}
