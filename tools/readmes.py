import json, os, glob
R='/home/claude/christian-torres-del-toro'
P=json.load(open('/home/claude/build/paths.json')); S=json.load(open('/home/claude/build/sources.json')); E=json.load(open('/home/claude/build/entries.json'))
UD={"U01":"Body of work named after a hard drive. Holds *The Hanged Man* (2020, first day at Jhon's), archival pigment print on Canson baryta, 56.5 x 40 in. Photo premonition; the suspended diptych beside the time-reflection laser image.",
"U02":"The body wrapped in plastic: pharmacy bags, construction plastic, surf, rocks, crosswalks, alleys. *This Place Is My Body* ch. 03, 'Plastic — we are disposable'. In THE WORK it is only named inside PALACIO no. 23 ('Body by Proxy').",
"U03":"The body and sand. *This Place Is My Body* ch. 04: 'Sand adheres to skin; washing removes what can be seen, while individual grains may remain.'",
"U04":"The body as receiving surface. *This Place Is My Body* ch. 05. The wax works began in dreams.",
"U05":"'EDIT 06 · TWO LENS' in the *This Place Is My Body* deck. Listed as unplaced in The Ordeal.",
"U06":"The portraits PAPI's Zone 4 describes: spiked balaclava mannequins, the lampshade nude by the clockwork window, the mirror on the beach, the ram skull, THE HAND in raw fat, the urinal water ritual.",
"U07":"Club Aqua Miami bathhouse series, in edit.","U08":"Planned first solo show (alt. *Sangre O Positiva*): religious critique, reworked art-history mirror pieces.",
"U09":"Planned live-streamed performance: lying in a cross on a giant cake while ants cross the body.","U10":"The 'Pick me' shirt and balloon animals outside Art Basel, Dec 2, 2026.",
"U11":"Dated album of planned works: the X-ray cross with his dad, blood pieces, the mirror Lamentation.","U12":"AI-animated video from motel self-portrait frames; ends with a poem from Blake."}
LEDGER={20:["Dates and venue: BFA at UF with X-rays in 2014, vs New World School and 'Mula installation 2023'. (THE WORK ledger 01)","Two counts: single-use cameras by mula, and 30 cameras through Verizon customers with 23 back — one project or two? (ledger 02)","Hialeah Hospital: X-rays made where you were born; the line joining the two facts still needs your yes. (ledger 12)"],
1:["Where the Sidewalk Ends and the Miami Springs Inn children — one project or two? (ledger 03)"],10:["One film or two with OUT OF NOTHING? Both hold Lotus House and the Phoenix. (ledger 04)"],11:["One film or two with ELECTRIC SLIDE? (ledger 04)"],
21:["Separate from MULA per your November note; the years shot are still not on record. (ledger 05)"],4:["The binder cites 2026 sources I have not checked yet: the Sept 2026 Fifth Circuit grand jury report, Auditor General 2026-015 and 2027-044, the Oct 9, 2026 Tampa Bay Times piece. Check each link before the binder goes public."],23:["First year: María's assignment Feb 10, 2012; birthday visits 2013–2024. Both kept. (ledger 06)","The Dec 2026 submission packet is not yours to send: it signs you Christian Torres, uses 'queer survival', names Rooms 06, 16 and 23 and a Chair In / Chair Out arc I can't find anywhere else in your archive (confirm or strike), cuts the broken-glass frames, and drops your twelve locked words. Keep it only as a record."],39:["30,000 people, not families. (ledger 07)"],
30:["Dates missing. (ledger 08)"],28:["Dates missing. (ledger 08)"],31:["Dates missing. (ledger 08)"],38:["Dates missing. (ledger 08)"],22:["Surname and cause of death unconfirmed; only christianh626 goes on the page. (ledger 09)"],
29:["PLUMAS: section title, collage name, or a separate work? (ledger 10)","Three versions: 49-slide deck, 12-page spreads, 27-page sequence with seven scan insertions. The entry describes the 27-page sequence. (ledger 11)"],
27:["Which structure is current: the THE WORK entry (three acts, 108 images), the VMS 14-plate clock, or the prose book (The Palacio / Queer Time / The Ruins)?","'Queer Time' as a movement title: keep, rename, or drop?"],
"U07":["Not numbered in THE WORK. It reads finished: give it a number?"],24:["The color room portraits (deck slides 14–19, 42–52): MOTEL (THE SANCTUARY) or 02 RYAN BLACK (portraits of sex workers)?"],
"U01":["Master file of The Hanged Man still needed (the preview is the 704×1000 screen file).","The laser image is iStock/Getty (da-kuk): license it or shoot your own before printing."],
47:["My Movie 5: is it CORNEA, or BARDO ('The Details from the Devil')?"],36:["Is The Ordeal the ATLAS OF THE WONDERING MIND, or its own work?","Plate 12 prints the copycat line; it has to come out."]}
def readme(k):
    path,title,sec=P[k]; d=os.path.join(R,path); os.makedirs(d,exist_ok=True)
    num = f"no. {int(k):02d}" if k.isdigit() else k
    L=[f"# {title}",f"`{num}` · {sec}",""]
    if k.isdigit():
        body=E[k].split('\n',1)[1] if '\n' in E[k] else ''
        L+=["## From THE WORK (catalogue, Nov 27, 2026) — his words, verbatim","","```text",body.strip(),"```",""]
    else:
        L+=["## What it is","",UD[k],"","Not numbered in THE WORK yet. Christian decides where it goes.",""]
    L+=["## Where the material lives",""]
    src=S.get(k,[])
    L+= [f"- {s}" for s in src] if src else ["- Nothing found yet in Drive, Dropbox or the uploads. Memory and the catalogue entry are the record."]
    L.append("")
    prev=sorted(glob.glob(os.path.join(d,'previews','**','*.jpg'),recursive=True))
    docs=sorted(glob.glob(os.path.join(d,'documents','*')))
    if prev:
        L+=["## Previews in this folder","",f"{len(prev)} small JPEGs (long side ≤ 1400 px) in `previews/`. Screen copies for curating, not print files.",""]
    if docs:
        L+=["## Documents in this folder",""]+[f"- `documents/{os.path.basename(x)}`" for x in docs]+[""]
    if LEDGER.get(int(k) if k.isdigit() else k):
        L+=["## Open","" ]+[f"- {x}" for x in LEDGER.get(int(k) if k.isdigit() else k,[])]+[""]
    open(os.path.join(d,'README.md'),'w').write("\n".join(L))
for k in P: readme(k)
# index
order=[str(i) for i in range(1,65)]+[f"U{i:02d}" for i in range(1,13)]
idx=["# THE WORK — index","","One folder per body of work. Numbers 01–64 follow THE WORK (Nov 27, 2026); numbers run straight through and are his. `U` folders hold work that has material but no number yet.","","Each folder: `README.md` (his catalogue text verbatim, where every source lives, open questions), `previews/` (small screen copies), `documents/` (PDFs that belong only to that work).",""]
cur=None
for k in order:
    path,title,sec=P[k]
    if sec!=cur: idx+=["",f"## {sec}",""]; cur=sec
    n=len(glob.glob(os.path.join(R,path,'previews','**','*.jpg'),recursive=True))
    tag=f" — {n} previews" if n else ""
    idx.append(f"- [{k if not k.isdigit() else k.zfill(2)} {title}]({path}/README.md){tag}")
idx+=["","## Outside the works","","- `catalogue/` — THE WORK PDF itself.","- `shows/this-place-is-my-body/` — the curated show PDF (Oct 2026). Its deck images are distributed into the works above.","- `about/` — material about the artist rather than one work (Seeing the Image Before It Is Real).","- `sources/` — inventories of Drive and Dropbox, the document digest, the Blue Book draft text.","- `sequences/` — sequence attempts, one file per try."]
open(os.path.join(R,'BODIES.md'),'w').write("\n".join(idx)+"\n")
print('ok', len(P))
