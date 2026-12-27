import pictures from "./data/pictures.json";
import education from "./data/education.json";
import "./practice.css";

const base = import.meta.env.BASE_URL;
const CYCLE = ["Wound", "Trace", "Erasure", "Intervention", "Scar", "Proxy", "Return"];

// The words are Christian's, from THE WORK (catalogue, November 2026).
export default function Practice() {
  return (
    <section id="create" className="practice">
      <div className="words">
        <h2>How I create</h2>
        <p>What heals is not restored. It becomes sensitive. Everything that happens leaves something behind, and someone always comes after to erase it. My job is to get there in between: wait, enter, read the room, leave before it is erased, and come back to see what survived.</p>
        <p>When the body disappears, objects hold what it can’t. I make the work first and find the rhyme later. In a binary system, I am the 2. My material is art history, memory, and the thing DNA does when it fractures and reconnects. I don’t have an artist statement. I kinda just am one.</p>
        <h3>The cycle</h3>
        <ol className="cycle">{CYCLE.map((c) => <li key={c}>{c}</li>)}</ol>
        <p>The practice runs as a seven-step cycle. It’s real.</p>
        <h3>Where it starts</h3>
        <p>I wanted a piano for about six months. At ten I got a camera for Christmas instead. After my art teacher died we got extra music classes with flutes, which I hated. With the camera I photographed my dogs, pets in baskets, my fifth-grade graduation.</p>
        <p>At fourteen I was working at Cameo photographing maternity. At fifteen a fashion show gave me my first gig, then events: backstage, the runway, the final call walk, the designer’s bow, nightclubs, a day-and-night shoot with Ivy Queen. My camera was the ID. By eighteen I was shooting communions for wealthy families, then weddings, funerals, anything. I never cared what I got paid, and that has been hard to shake.</p>
        <p>The technique kept growing while the creative process fell short. Then I dreamed I was a candle wasting away. I was running through a night where people were covered in wax, some of them lit by fire. My hands were dripping wax. I was a candle, trying to reach somebody who was a candle too, so they couldn’t really help me. I woke up knowing I could control what happens in the lens to recreate what I see in my dreams. That freed me.</p>
        <h2>Me and my teaching</h2>
        {education.map((e) => (
          <div key={e.title}>
            <h3>{e.title}</h3>
            {e.text.map((t) => <p key={t}>{t}</p>)}
          </div>
        ))}
      </div>
      <h2 className="words">My pictures</h2>
      {pictures.map((s) => (
        <div key={s.series} className="series">
          <h3 className="words">{s.series}</h3>
          <div className="wall">
            {s.pictures.map((p, i) => (
              <a key={p.file} href={`${base}work/${p.file}`} target="_blank" rel="noreferrer">
                <img src={`${base}work/${p.file}`} width={p.w} height={p.h} loading="lazy" alt={`${s.series}, photograph ${i + 1} by Christian Torres del Toro`} />
              </a>
            ))}
          </div>
        </div>
      ))}
    </section>
  );
}
