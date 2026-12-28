import { useCallback, useMemo, useRef, useState } from "react";
import squares from "./data/squares.json";
import { works } from "./works";
import Court, { SIDE_COLOR } from "./Court";
import Practice from "./Practice";
import Reels from "./Reels";
import Plan, { planText } from "./Plan";
import Guide, { useGuide, type Action } from "./Guide";
import { NUMBERS, PLAYERS, SCENARIOS, money, type Values } from "./scenarios";

const SIDES = { self: "Self", imagination: "Imagination", relationships: "Relationships", voice: "Voice & Professionalism" } as const;
const SPINS = [["Spin One", "Together"], ["Spin Two", "Teams"], ["Spin Three", "Self"], ["Spin Four", "Theirs"]];
const PLATES = [
  ["control-of-the-frame", "Give them control of the frame. Notice the barrier underneath the visible behavior. If the assignment closes, open another route."],
  ["breakage", "Breakage was not the whole story. The boy who refused the pot received a camera and later photographed his peers."],
  ["possession-is-not-access", "Trust has a material form. Possession is not access."],
];
const base = import.meta.env.BASE_URL;
const start = (i: number): Values => Object.fromEntries(SCENARIOS[i].controls.map((c) => [c.id, c.start]));
const grid = (n: number) => (n <= 10 ? { gridColumn: 11 - n, gridRow: 11 } : n <= 20 ? { gridColumn: 1, gridRow: 21 - n } : n <= 30 ? { gridColumn: n - 19, gridRow: 1 } : { gridColumn: 11, gridRow: n - 29 });
const go = (id: string) => document.getElementById(id)?.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "start" });

export default function App() {
  const [at, setAt] = useState(0);
  const [vals, setVals] = useState<Values>(() => start(0));
  const [share, setShare] = useState(false);
  const [sq, setSq] = useState(0);
  const [spin, setSpin] = useState(0);
  const [flat, setFlat] = useState(false);
  const [dice, setDice] = useState<number[] | null>(null);
  const [level, setLevel] = useState("");
  const guide = useGuide();
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const strip = useRef<HTMLDivElement>(null);

  const s = SCENARIOS[at];
  const total = s.total(vals);
  const each = total / PLAYERS;
  const lines = useMemo(() => s.lines(vals), [s, vals]);
  const top = Math.max(1, ...lines.map((l) => l.amount));

  const pick = useCallback((i: number) => { setAt(i); setVals(start(i)); setShare(false); }, []);
  const openSquare = useCallback((n: number) => { setSq(n); go("square"); }, []);
  const showWork = useCallback((id: string) => { go("work"); document.getElementById(`work-${id}`)?.scrollIntoView({ behavior: "smooth", inline: "center", block: "nearest" }); }, []);

  const act = useCallback((a: Action) => {
    const i = SCENARIOS.findIndex((x) => x.id === a.scenario);
    if (i >= 0) { pick(i); if (a.share !== null) setShare(a.share); go("court"); }
    else if (a.square !== null && a.square >= 0 && a.square < 40) openSquare(a.square);
    else if (a.work && works.some((w) => w.id === a.work)) showWork(a.work);
  }, [pick, openSquare, showWork]);

  // Passing GO moves the whole board up one spin. Spin Four is the last one.
  function move(steps: number) {
    const to = sq + steps;
    setSq((to + 40) % 40);
    if (to >= 40 && spin < 3) { setSpin(spin + 1); setLevel(`You made it around. ${SPINS[spin + 1][0]}: ${SPINS[spin + 1][1]}.`); }
    else if (to >= 40) setLevel("You made it around again. The board is yours now.");
    else if (to < 0 && spin > 0) { setSpin(spin - 1); setLevel(`Back to ${SPINS[spin - 1][0]}.`); }
    else setLevel("");
  }
  function roll() {
    const d = [1, 2].map(() => 1 + Math.floor(Math.random() * 6));
    setDice(d);
    move(d[0] + d[1]);
  }

  const cur = squares[sq];
  const color = SIDE_COLOR[cur.side];
  const key = `${sq}-${spin}`;
  const card = cur.spins[Math.min(spin, 2)] as { title: string; question: string; note?: string };
  const hung = works.filter((w) => w.square === sq);

  return (
    <>
      <main>
        <section id="court" className="stage-wrap">
          <div className="stage">
            {flat ? <div className="noscene"><p>{share ? `All ${PLAYERS} people on the board carry ${money(each)} each.` : `${s.payer} carries ${money(total)}.`}</p></div>
              : <Court square={s.square} total={total} share={share} onSquare={openSquare} onFail={() => setFlat(true)} />}
            <header>
              <h1>The People’s Prosperity Board</h1>
              <nav aria-label="Sections"><a href="#board">The board</a>{works.length > 0 && <a href="#work">The kids’ work</a>}<a href="#how">How it works</a><a href="#create">How I create</a></nav>
            </header>
            <div className="verdict">
              <p className="amount" aria-live="polite">
                <strong>{money(share ? each : total)}</strong>
                <span>{share ? `each, across all ${PLAYERS} squares` : `${s.unit}`}</span>
              </p>
              <div className="switch" role="group" aria-label="Who pays">
                <button aria-pressed={!share} onClick={() => setShare(false)}>{s.id === "beds" ? "One prison bed" : `${s.payer} pays`}</button>
                <button aria-pressed={share} onClick={() => setShare(true)}>Everyone pays</button>
              </div>
            </div>
          </div>

          <article className="page">
            <div className="tabs" role="tablist" aria-label="Scenarios">
              {SCENARIOS.map((x, i) => <button key={x.id} role="tab" aria-selected={i === at} onClick={() => pick(i)}>{x.tab}</button>)}
            </div>
            <h2>{s.title}</h2>
            <p>{s.story}</p>
            {s.controls.map((c) => (
              <label className="slide" key={s.id + c.id}>
                <span>{c.label}<b>{c.format(vals[c.id])}</b></span>
                <input type="range" min={c.min} max={c.max} step={c.step} value={vals[c.id]} onChange={(e) => setVals({ ...vals, [c.id]: +e.target.value })} />
              </label>
            ))}
            {s.id === "rent" && (
              <div className="chips">
                <button onClick={() => setVals({ ...vals, wage: NUMBERS.minWageUS.value })}>Federal minimum, $7.25</button>
                <button onClick={() => setVals({ ...vals, wage: NUMBERS.minWageFL.value })}>Florida minimum, $15</button>
                <button onClick={() => setVals({ ...vals, rent: NUMBERS.rentStudio.value })}>Studio, $1,953</button>
                <button onClick={() => setVals({ ...vals, rent: NUMBERS.rentOneBed.value })}>One bedroom, $2,121</button>
              </div>
            )}
            <ul className="ledger">
              {lines.map((l) => (
                <li key={l.who}><span className="who">{l.who}<small>{l.what}</small></span><b>{money(l.amount)}</b><i style={{ width: `${Math.max(1, (l.amount / top) * 100)}%` }} /></li>
              ))}
            </ul>
            <p className="finding">{s.finding(vals)}</p>
            <dl>
              <dt>What did this cost?</dt><dd>{money(total)} {s.unit}. {s.limits}</dd>
              <dt>To whom?</dt><dd>{share ? `Everyone on the board, ${money(each)} each. That is arithmetic, not a law.` : `${s.payer}.`}</dd>
              <dt>Who decided?</dt><dd>{s.decided}</dd>
            </dl>
            {s.missing.length > 0 && <div className="missing"><h3>Numbers we’re still looking for</h3><ul>{s.missing.map((m) => <li key={m}>{m}</li>)}</ul></div>}
            <details>
              <summary>Where the numbers come from</summary>
              <ul>{s.sources.map((k) => { const n = NUMBERS[k]; return <li key={k}>{n.label}: {k === "wageTheft" ? "3 times the wages" : `${money(n.value)} ${n.unit}`}. {n.year}. {n.url ? <a href={n.url} target="_blank" rel="noreferrer">{n.source}</a> : n.source}</li>; })}</ul>
            </details>
            <button className="link" onClick={() => openSquare(s.square)}>This lands on {squares[s.square].property}. See what the kids do there</button>
          </article>
        </section>

        <section id="board" className="board">
          <div className="board-side">
          <div className="board-map" role="group" aria-label="The 40 squares">
            {squares.map((x) => (
              <button key={x.n} style={{ ...grid(x.n), ["--c" as string]: SIDE_COLOR[x.side] }} aria-pressed={x.n === sq} aria-label={`${x.property}: ${spin < 3 ? x.spins[spin].title : "Theirs"}`} onClick={() => setSq(x.n)}>{x.n}</button>
            ))}
            <div className="middle">
              <span className="level">{SPINS[spin][0]}<small>{SPINS[spin][1]}</small></span>
              {guide ? <button className="chris" onClick={() => dispatchEvent(new Event("open-ai-chris"))}><img src={`${base}chat/ai-chris.jpg`} alt="" /><span>Ask AI Chris</span></button> : <img className="chris" src={`${base}chat/ai-chris.jpg`} alt="Christian" />}
              <button onClick={roll}>Roll</button>
              <small aria-live="polite">{level || (dice ? `${dice[0]} and ${dice[1]}` : "Pass GO to reach the next spin")}</small>
            </div>
          </div>
          <p className="asks">What did this cost? To whom? Who decided?</p>
          </div>
          <article id="square" className="card">
            <h2 style={{ background: color }}>{cur.property}</h2>
            <p className="side">{SIDES[cur.side as keyof typeof SIDES]}, square {cur.n}</p>
            <div className="tabs" role="tablist" aria-label="Spins">
              {SPINS.map(([a, b], i) => <button key={a} role="tab" aria-selected={i === spin} onClick={() => { setSpin(i); setLevel(""); }}>{a}<small>{b}</small></button>)}
            </div>
            {spin === 3 ? (
              <><h3>This one is theirs.</h3><p>Spin Four is blank on purpose. The kids make the rules, choose the cause and author the square.</p></>
            ) : (
              <>
                <h3>{card.title}</h3>
                {card.note ? <><p className="who">{cur.inClass}</p><p>{card.note}</p></> : spin === 0 && <p>{cur.inClass}</p>}
                {sq === 0 && spin === 1 && <details><summary>First, the two-week break: video and sound</summary><Plan id="break" /></details>}
                {cur.kind === "chance" && spin > 0 && <Reels key={key} />}
                <Plan id={key} />
                {card.question && (
                  <label className="answer"><span>{card.question}</span>
                    <textarea id="square-answer" rows={3} maxLength={1500} value={answers[key] ?? ""} placeholder="Answer it yourself" onChange={(e) => setAnswers({ ...answers, [key]: e.target.value })} />
                    <small>Only you see this. It’s gone when you close the page.</small>
                  </label>
                )}
              </>
            )}
            {hung.map((w) => <button key={w.id} className="hung" onClick={() => showWork(w.id)}><img src={`${base}kids/${w.id}.jpg`} alt="" width={w.w} height={w.h} loading="lazy" /><span>{w.title}</span></button>)}
            <div className="row"><button onClick={() => { move(-1); go("square"); }} disabled={sq === 0 && spin === 0}>Previous</button><button onClick={() => { move(1); go("square"); }}>{sq === 39 && spin < 3 ? `Pass GO to ${SPINS[spin + 1][0]}` : "Next square"}</button></div>
          </article>
        </section>

        {works.length > 0 && <section id="work" className="work">
          <div className="work-head"><h2>The kids made this</h2>
            <div className="row"><button aria-label="Previous work" onClick={() => strip.current?.scrollBy({ left: -strip.current.clientWidth * 0.8, behavior: "smooth" })}>Previous</button><button aria-label="Next work" onClick={() => strip.current?.scrollBy({ left: strip.current.clientWidth * 0.8, behavior: "smooth" })}>Next</button></div>
          </div>
          <div className="strip" ref={strip} tabIndex={0} aria-label="Student work, swipe to see more">
            {works.map((w) => (
              <figure key={w.id} id={`work-${w.id}`}>
                <img src={`${base}kids/${w.id}.jpg`} alt={w.title} width={w.w} height={w.h} loading="lazy" />
                <figcaption><b>{w.title}</b>{w.text}<button className="link" onClick={() => openSquare(w.square)}>{squares[w.square].property}</button></figcaption>
              </figure>
            ))}
          </div>
          <p className="fine">Names are covered. Nobody’s face is shown. All of this was made before the board, which is new and hasn’t been tested yet.</p>
        </section>}

        <section id="how" className="how">
          <div className="rules">
            <h2>No money. No payment. No penalty.</h2>
            <p>It’s a season played on a real Monopoly board, in board order, two class days a week: one in person, one online. The board never pays the kids. Real pay comes from real shoots.</p>
            <ol>
              <li><b>Together.</b> Three weeks of camera and photography basics, then the whole class walks the board square by square.</li>
              <li><b>Teams.</b> Two weeks of video and audio, then small groups study rules, inequality and cooperation.</li>
              <li><b>Self.</b> Each kid takes on an issue, defends a budget and makes a chapter.</li>
              <li><b>Theirs.</b> The kids get the board and change the rules.</li>
            </ol>
            <h3>How the kids appear</h3>
            <p>It’s between Christian and the kid. Each one chooses: a black figure with a changed voice, an AI render of whoever they want to look and sound like, a stand-in they create, or themselves.</p>
            <h3>Monopoly was a lesson first</h3>
            <p>Elizabeth Magie patented The Landlord’s Game in 1904 to teach how land monopoly enriches owners at everyone else’s expense. She wrote two sets of rules. Under her Prosperity rules, everyone gained when anyone acquired property. This board goes back to what the game was built to teach.</p>
          </div>
          <div className="plates">{PLATES.map(([f, alt]) => <img key={f} src={`${base}plates/${f}.jpg`} alt={alt} loading="lazy" width={935} height={1210} />)}</div>
        </section>
      </main>
      <Practice />
      <footer><p>99X / Miami Phototheology. Christian Torres del Toro.</p><p>99X is 99 Arts. The X is us taking back what they took from us.</p></footer>
      {guide && <Guide guide={guide} onAction={act} looking={spin < 3 ? `Square ${sq}, ${cur.property}, ${SPINS[spin][0]}: ${card.title}\n${planText(key)}` : `Square ${sq}, ${cur.property}, Spin Four, which belongs to the kids`} />}
    </>
  );
}
