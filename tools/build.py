import json, os, re, shutil, subprocess, glob
from PIL import Image
R='/home/claude/christian-torres-del-toro'
U='/mnt/user-data/uploads'
E=json.load(open('/home/claude/build/entries.json'))
SECT=[("I","veto","VETO",1,8),("II","structures","IMPORTANT STRUCTURES IN THE MAKING",9,15),("III","learning-transfer","LEARNING / TRANSFER",16,19),("IV","vms-1","VISUAL MYTHOLOGY SYSTEM / I",20,23),("V","vms-2","VISUAL MYTHOLOGY SYSTEM / II",24,38),("VI","witness-memory","WITNESS / MEMORY",39,43),("VII","environment-moving-image","ENVIRONMENT / MOVING IMAGE",44,52),("VIII","sound","SOUND",53,55),("IX","written-record","THE WRITTEN RECORD",56,61),("X","practice","PRACTICE",62,64)]
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower().replace('’','').replace('²','2')).strip('-')[:48]
FULL={17:"IT’S 7AM. DO YOU KNOW IF YOUR CHILD IS GETTING AN EDUCATION?",15:"THE RECLAIMED TESTAMENT: THE FOUR HORSEMEN METHOD"}
paths={}
for rn,ss,name,a,b in SECT:
    for n in range(a,b+1):
        title=FULL.get(n,E[str(n)].split('\n')[0])
        paths[n]=(f"works/{rn}-{ss}/{n:02d}-{slug(title)}",title,f"{rn} · {name}")
UNF=[("U01","PROMETHEUS","Body of work named after a hard drive. Holds *The Hanged Man* (2020, first day at Jhon's), archival pigment print on Canson baryta, 56.5 x 40 in. Photo premonition; the suspended diptych beside the time-reflection laser image."),
("U02","PLASTIC / BODY PROXY","The body wrapped in plastic: pharmacy bags, construction plastic, surf, rocks, crosswalks, alleys. *This Place Is My Body* ch. 03 'Plastic — we are disposable'; the Body Proxy lecture deck; in THE WORK only named inside PALACIO no. 23 ('Body by Proxy')."),
("U03","SAND MAN","The body and sand. *This Place Is My Body* ch. 04: 'Sand adheres to skin; washing removes what can be seen, while individual grains may remain.' Sand body archive in The Ordeal."),
("U04","WAX","The body as receiving surface. *This Place Is My Body* ch. 05. The wax works began in dreams (the candle dream; 'Seeing the image before it is real')."),
("U05","TWO LENS","'EDIT 06 · TWO LENS' in the *This Place Is My Body* deck (slides 55–63). Listed as unplaced in The Ordeal."),
("U06","STUDIO AND FETISH PORTRAITS","The portraits PAPI's Zone 4 describes: spiked balaclava mannequins, the lampshade nude by the clockwork window, the mirror on the beach, the ram skull, THE HAND in raw fat, the urinal water ritual."),
("U07","AQUA","Club Aqua Miami bathhouse series, in edit. Lightroom album link in memory."),
("U08","SAN CRISTÓBAL","Planned first solo show (alt. *Sangre O Positiva*): religious critique, reworked art-history mirror pieces."),
("U09","ANSWER ME","Planned live-streamed performance: lying in a cross on a giant cake while ants cross the body."),
("U10","PICK ME","The 'Pick me' shirt and balloon animals outside Art Basel, Dec 2, 2026."),
("U11","FUTURE ALBUM","Dated album of planned works: the X-ray cross with his dad, blood pieces, the mirror Lamentation."),
("U12","RUMI VISUAL POEM","AI-animated video from motel self-portrait frames; ends with a poem from Blake.")]
for code,title,desc in UNF:
    paths[code]=(f"works/XI-unfiled/{code}-{slug(title)}",title,"XI · UNFILED (has material, no number in THE WORK yet)")
# ---------- sources per work ----------
D='Drive'; S={}
def add(k,*items): S.setdefault(k,[]).extend(items)
add(1,"Memory: the children of the Miami Springs Inn sit with DE MULA's shared-camera projects.","The Ordeal (appendix): MIAMI SPRINGS INN listed as unplaced.")
add(2,"*This Place Is My Body* (curated PDF, Oct 2026) ch. 06 pp. 36–40: images and the Ryan Black text ('Blood don't know if you've been saved. Blood knows blood.'). Previews here.","The Ordeal plate 07 list: 'Ryan Black: The Recent War on Drugs'.","Drive: *Jet Fuel* — public ADAP cut (Jan 2026) is citable from news; the named allegations in that file are not.")
add(3,"Drive: *Interpersonal Perception and Social Stigma Lesson* (the 99X master board lesson; mostly AT&T record, private).")
add(4,"Memory: format and scope decisions for the binder.")
add(5,"Drive: *The Brilliant Blue Book — Foreword (Full Density Master)* — finished; gold for the origin chapter.","Drive (Untitled folder, 2026-07-25): FINAL DRAFT.pdf (text in `sources/brilliant_blue_book_final_draft.txt`), New Draft Blue Field.pdf, FINAL Quiet Door merged.pdf, Part II EVERYTHING Loosely Tied.docx.","Drive: *Research Plan Refinements and Execution* — the 99 Protocol math.")
add(8,"Memory: scope of the 650-check audit.")
add(10,"Drive: *Archival Audit and Peer Review* node 08 — 'Electric Side 11:11' runtime alignment notes.")
add(11,"Drive: *No, you're not understanding. It has to be a free…* — Free Ticket Tuesdays model (free ticket, concessions, QR to the filmmaker, Art Basel).","Drive: *Architectural Resurrections* — the Cinema Sanctuary / AMC Community Catalyst model, 'Coming Out of the Dark' IMAX.")
add(14,"Claude Project: *Dos patios*.")
add(15,"Drive: *AI Analysis of Personal Archives* — Saint Sebastian, 'Begotten, and made' (also see no. 30). Private file; flags in the digest.")
add(16,"Drive folder **Oolight** — weekly Thursday folders from Oct 22, 2026.","Drive: student decks — *Silvio Prococci — Curated Sequence & Shooting Direction* (+ .pptx), *Aliya Weitz Critique Deck*; folder **Marvin**.","Drive: *BODY PROXY — Artist Lecture & Critique* (Part II is the 'Killing your darlings' workshop for the class).","Drive: *Alternate Life Odyssey* — the assignment **New Fable Who This**.","Drive (empty shells): Class 1 Lecture Script; Lucid Dreaming & AI Recreation field guide; Full Course Progression; New World Map Oolite Partnership.","Upload: *Seeing the Image Before It Is Real* (the dream method's source account) — copy in `about/`.")
add(17,"Drive: *Research Plan Refinements and Execution* — Critical Aesthetic Pedagogy, the Community Chest cards CC-01 to CC-07, the golden sword, Beyoncé-at-GO, the tetrahedron (Monroe, Diana, Spears, Houston).")
add(18,"Drive: *AI Analysis of Personal Archives* — Lizzie Magie, *Blacks & Whites*, 'Bitch better have Magie's rig back'.")
add(19,"Memory: what went wrong there is why Oolite students sign a camera release.")
add(20,"The Ordeal: plate 13 ([mahy-am-ee], del Toro pp. 3–42, 49 works) and 'No scan exists' (MOOLAH X-rays, del Toro pp. 38–40).","Drive: *PAPI — Curatorial Proposal* §2.5 *Moolah* (spring scales, stretch-wrapped packages).","Dropbox: `/HIDDEN WORK/CUBA`.")
add(21,"Drive: *PAPI — Curatorial Proposal* §2.1 (Lido, Astral, Infanta, 23 y 12, Mantilla, Campoamor).","Drive: *Architectural Resurrections* (Negrete, Arenal, Campoamor, 23 y 12 — 'Erasure by Neglect').","Drive: *Archival Audit and Peer Review* node 68 — your Instagram posts from 2015 predate Sandretto's *Cines de Cuba* (2017–19). Pull the post dates.","The Ordeal plate 08 (Safari and del Toro pages, with Palacio).","Dropbox: `/HIDDEN WORK/CUBA`.")
add(22,"Drive: *Chris2Christian_Complete_Parallel_Archive_Walkthrough_Updated* (current) + three earlier versions (Master, Complete, Visual); *Plate_01_Miami_Herald_Demolition_Side_By_Side*.","Drive PDFs: *Parallel_Archive_Joseph_Tamargo_Lineage* (best first-person telling; two copies), *Parallel_Archive_Dr_Joseph_Cambray_Submission*, *Parallel_Archive_Synchronicity_Research_Submission*; *Chris.pdf* (Presentation 4: 'The first image his mom sent me').","Drive: *Parallel Archive Comparison Analysis* (The Parallel Eye; evidence ladder; vellum facing pages), *Research Plan* (wave model, sonification C3–C8), *Archival Audit* (nodes 72–86), *The Contaminated Sanctuary* §III.","Flags: surname (Hernandez/Torres) and cause of death differ across docs; pair dates differ (Beach/Plastic). Vivian's contact details sit in two private files.")
add(23,"*This Place Is My Body* deck slides 65–71 and curated PDF ch. 08 pp. 49–54 ('Palacio Ruins'). Previews here.","Drive: *The Contaminated Sanctuary* §V (Threshold → Occupation → Trace → Artifact → Public Framing as a Book of Hours lattice); *Cruising Eden* §I (The Okeechobee Lattice).","Dropbox: `/HIDDEN WORK/MOTEL` — *MOTEL_OLD_EXPLORING IDENTITY.pdf* (38 MB), *MOTEL_NEW_EXPLORING IDENTITY.pdf* (218 MB), both Apr 2023, too large for the connector.","The Ordeal plate 08 triptych: Motel Series print 13×13 (Safari p.44), 'Unexpected' installed 08/11/2013 (Safari p.49), The Ruins of the Palacio (Safari p.9).","Drive part 3: motel4.jpg.")
add(24,"*This Place Is My Body* deck slides 2–10, 14, 17–19, 42–52, 63 and curated PDF ch. 01 'Sanctuary' pp. 4–11 and ch. 07 'Voyeur' pp. 41–48. Previews here, voyeur frames in `previews/voyeur/`.","Wall text, his poem signed C.Del Toro: 'I had a dream and You were in it… The maid must know our face.' (also in Drive *Chris.pdf*).","Drive: *PAPI* §2.3 (sanguine corridors, cyan regulation, room 222, the brass luggage cart under the shark painting).")
add(25,"*This Place Is My Body* deck slides 11–13 and curated PDF ch. 02 'By Proxy' pp. 12–18: *Untitled Still #1–4*, silver gelatin, about 20 × 20 in. each; 'Unexpected', opened 08/11/2013. Previews here.","Drive: *The Contaminated Sanctuary* §II (material contamination).")
add(26,"Drive folder **Letters to Jean**.","*This Place Is My Body* deck slide 57: *Jean Pierre Lemme Get a Cigarette*, c. 2020, beside Hujar's *David Wojnarowicz Smoking* (1981), found later. Preview here.")
add(27,"Drive: *Cruising Eden* (prose, nine sections; byline 'Christian Torres Eden'; movements The Palacio, Queer Time, The Ruins).","Drive: *Visual Mythology System Analysis* (the 14-plate clock).","Drive folders **Part 1** to **part7** and **table/bed** (uploaded Jul 19, 2026, ~400 full-size images; names include JEAN, jerome, motel4, ven, bed1). Probably the Cruising Eden pool — confirm.","*This Place Is My Body* deck slides 15–16: paint on paper (the Craigslist sessions in §III?). Previews here — confirm.","The Ordeal: 'most of CRUISING EDEN' unplaced.")
add(28,"*This Place Is My Body* deck slides 58–59 ('The men as transient lovers, absorbed by the objects in the space'). Previews here.","Drive: *Untitled* (2026-06-27) — AI read of contact sheets (fireplace in sick greens, LED-framed door, lit mirrors, projected grid on a torso). Which body? Ask.")
add(29,"Drive: *Bro.pdf* — 'Presentation 20', 51-page image deck titled BARDO with a PLUMAS section.","Upload: *My Movie 5* ends on the title card 'THE DETAILS FROM THE DEVIL' (BARDO's working title) — see no. 47.")
add(30,"Drive: *AI Analysis of Personal Archives* (Sebastian, the IV lines, 'Begotten, and made'). Private file.")
add(31,"*This Place Is My Body* deck slides 72–78 and curated PDF ch. 09 pp. 55–61. Previews here.","The Ordeal plate 02 and appendix (del Toro pp. 97–104, frames returned fused).")
add(32,"The Ordeal plate 12: star-eye portrait (del Toro p.1).")
add(33,"Drive: *Research Plan* — *The Book of Christian Liber Novus*: Ascent (Matins–Compline), Descent (Nox prima–septima), Seven Sermons to the Dead.")
add(34,"Uploads: *Every Figure in My Sky — Working Plates* (23 pp., 87 figures, sketch frames) and *Master Plates* (9 pp.). Copies here.","Drive: *did I have any shooting stars…* (Halley's outburst, Feb 12, 1991).")
add(36,"Upload: *The Ordeal — A Wall Label* (39 pp., 2026): 13 mechanisms, each with failure and function, placed against your images; 235 works sorted. Copy here. This reads as ATLAS OF THE WONDERING MIND in practice — confirm.","Drive: *Gnostic Archetypes & Clinical Diagnoses* ('Earth Is Hell: Mapping Diagnoses to Visual Archetypes') — see also no. 58.","Flag: The Ordeal plate 12 prints 'I'm not a copycat. I am the copy.' — the line you now reject.")
add(37,"Memory: the vase store on Biscayne is closing.")
add(39,"Dropbox: Memories.Today folders, `/HIDDEN WORK/MEMORIES.TODAY`, *Memories Today Questionaire.pdf*, *memories.today.keynote1.key* (6 GB).","Drive: *Archival Audit* nodes 47–54 (Paula F. Howard's 2017 *Memories.Today* workbook).")
add(40,"Dropbox: `/Andy Garcia` (Dec 2021).")
add(42,"The Ordeal plate 06: casket, flowers, crucifix (from the funeral work).")
add(43,"Drive: *Validation of Intuitive Insight* (the two directors' calls, Tarantino and Andy García). Private.")
add(44,"Dropbox: `/VanGogh`, `/VincentVanGogh` (2022).","The Ordeal plate 11: Van Gogh Haus campaign and Sunflower Bar menu (REEL-3 p.2).","Drive: *Architectural Resurrections* (Almond Blossom, the two-person system, $2 million — your claim; needs backing paper before public use).")
add(47,"Upload: *My Movie 5* (1:45, 1280×720): title card 'THE KNIFE EDGE'; motel room, fire, water, a figure in rainbow shag fur (PRISM?), ends 'THE DETAILS FROM THE DEVIL'. Contact sheet here. CORNEA or BARDO? Ask.")
add(49,"Drive: *Alternate Life Odyssey* — *The Fall of the Little Prince*: the 21-day coma, Preciosa and Pepsi in the basket, the pelican chorus, the tar-slick mushroom, the golden thread, Divorce Beach, *la última Coca-Cola en el desierto*, Valerius the architect, 'to never look away from a crack'.")
add(51,"Drive: *PAPI — Curatorial Proposal & Artistic Thesis for Rina Carvajal* (addressed to MOAD; four zones; reclaiming Percy).")
add(58,"Drive: *Gnostic Archetypes & Clinical Diagnoses* — the deck version.")
add(59,"Drive: *Visual Mythology System Analysis* (fourteen positions).","Drive: *Parallel Archive Comparison Analysis* (The Parallel Eye protocol).")
add(62,"Upload: *THIRTY* (30-page portfolio: performance, concert, stage, editorial, light painting). Previews here.","Drive: the Dec 1, 2026 shoot (75 Canon files, _P5A0045–0142) — body not named yet.","Dropbox: `/Photography Portfolio`, `/portfolio usb back ip`, client folders.")
add(63,"Dropbox: `/Felix Gonzalez Torres` (2024).")
add(64,"Memory: Brandon Sweet made the parade art.")
add("U01","Uploads this session: The Hanged Man screen file; Room A and Room B suspended-diptych mockups; room sheets A and B; *Google 4* (ScienceAlert, Dec 4, 2026, light reflecting backward in time). Copies here.","Memory: Prometheus; Jhon.")
add("U02","*This Place Is My Body* deck slides 20–33, 35 and curated PDF ch. 03 pp. 19–26. Previews here.","Drive: *BODY PROXY — Artist Lecture & Critique* (CVS and Navarro bags; Descent from the Cross; Rubens, Caravaggio; the 21-page PDF edit).","The Ordeal plates 01, 04, 09, 12 (Untitled-174 pages).")
add("U03","*This Place Is My Body* deck slide 34 and curated PDF ch. 04 pp. 27–30. Previews here.","The Ordeal plates 06–07 (sand body archive).","Drive: *Archival Audit* — sand and body-in-earth series (vs Wojnarowicz, *Face in Dirt*).")
add("U04","*This Place Is My Body* deck slides 36–41 and curated PDF ch. 05 pp. 31–35. Previews here.","The Ordeal 'The coupling' (wax body archive).","Upload: *Seeing the Image Before It Is Real* ('His wax works originated in dreams').")
add("U05","*This Place Is My Body* deck slides 53–56, 60–62. Previews here.")
add("U06","Drive: *PAPI* §2.2 and Zone 4.","*This Place Is My Body* deck slide 64 (mirror over the groin on the beach). Preview here.")
add("U07","Memory: Lightroom album link.")
for k in list(paths): S.setdefault(k,[])
# ---------- images ----------
SL={}
def mapsl(k,rng,sub=''):
    for i in rng: SL[i]=(k,sub)
mapsl(24,range(2,11)); mapsl(24,[14,17,18,19]); mapsl(24,range(42,53),'voyeur'); mapsl(24,[63],'voyeur')
mapsl(25,[11,12]); mapsl(27,[15,16]); mapsl("U02",list(range(20,34))+[35]); mapsl("U03",[34]); mapsl("U04",range(36,42))
mapsl("U05",[53,54,55,56,60,61,62]); mapsl(26,[57]); mapsl(28,[58,59]); mapsl("U06",[64]); mapsl(23,range(65,72)); mapsl(31,range(72,79))
def prev(src,dst):
    im=Image.open(src).convert('RGB'); im.thumbnail((1400,1400)); os.makedirs(os.path.dirname(dst),exist_ok=True); im.save(dst,quality=82)
cnt={}
for f in sorted(glob.glob('/home/claude/pp/slides/*.jpg')):
    m=re.match(r's(\d+)_(\d+)',os.path.basename(f)); i=int(m.group(1))
    if i not in SL: continue
    k,sub=SL[i]; d=os.path.join(R,paths[k][0],'previews',sub)
    prev(f,os.path.join(d,f"deck-slide{i:02d}-{m.group(2)}.jpg")); cnt[k]=cnt.get(k,0)+1
# curated pdf pages for Ryan Black & Sand Man
tmp='/home/claude/build/cur'; os.makedirs(tmp,exist_ok=True)
for k,(a,b) in {2:(37,38),"U03":(28,29)}.items():
    subprocess.run(['pdftoppm','-r','80','-f',str(a),'-l',str(b),'-jpeg',f'{U}/f535f9b0-Christian_Torres_This_Place_Is_My_Body_CURATED_2026.pdf',f'{tmp}/p{a}'],check=True)
    for f in sorted(glob.glob(f'{tmp}/p{a}*.jpg')):
        prev(f,os.path.join(R,paths[k][0],'previews','curated-pdf-'+os.path.basename(f))); cnt[k]=cnt.get(k,0)+1
# THIRTY pages
subprocess.run(['pdftoppm','-r','72','-jpeg',f'{U}/4f7bf6a6-THIRTY.pdf',f'{tmp}/thirty'],check=True)
for f in sorted(glob.glob(f'{tmp}/thirty*.jpg')):
    prev(f,os.path.join(R,paths[62][0],'previews',os.path.basename(f))); cnt[62]=cnt.get(62,0)+1
# movie sheet
prev('/home/claude/mov/montage.jpg',os.path.join(R,paths[47][0],'previews','my-movie-5-contact-sheet.jpg'))
# Prometheus
pd=os.path.join(R,paths["U01"][0])
for src,name in [(f'{U}/df0bb05e-image.png','the-hanged-man-screen-file.jpg'),('/home/claude/dlc/Hanged_Man_Diptych_Room_A.jpg','diptych-room-a.jpg'),('/home/claude/dlc/Hanged_Man_Diptych_Room_B.jpg','diptych-room-b.jpg')]:
    if os.path.exists(src): prev(src,os.path.join(pd,'previews',name))
for src in glob.glob('/home/claude/stmt/*.pdf')+glob.glob('/home/claude/hm/*.pdf'):
    os.makedirs(os.path.join(pd,'documents'),exist_ok=True); shutil.copy(src,os.path.join(pd,'documents',os.path.basename(src)))
# documents
def cp(src,k,name):
    d=os.path.join(R,paths[k][0],'documents'); os.makedirs(d,exist_ok=True); shutil.copy(src,os.path.join(d,name))
cp(f'{U}/6b18a88a-Every_Figure_in_My_Sky_B_Plates.pdf',34,'Every_Figure_in_My_Sky_Working_Plates.pdf')
cp(f'{U}/05aa86b7-Master_Plates_Every_Figure_in_My_Sky.pdf',34,'Every_Figure_in_My_Sky_Master_Plates.pdf')
cp(f'{U}/d5c272bc-The_Ordeal_A_Wall_Label.pdf',36,'The_Ordeal_A_Wall_Label.pdf')
cp(f'{U}/7f75766d-Google_4.pdf',"U01",'ScienceAlert_Light_Reflecting_Backward_in_Time.pdf')
os.makedirs(f'{R}/shows/this-place-is-my-body',exist_ok=True); shutil.copy(f'{U}/f535f9b0-Christian_Torres_This_Place_Is_My_Body_CURATED_2026.pdf',f'{R}/shows/this-place-is-my-body/This_Place_Is_My_Body_CURATED_2026.pdf')
os.makedirs(f'{R}/catalogue',exist_ok=True); shutil.copy(f'{U}/466edb71-THE_WORK_Christian_Torres_del_Toro_A_Black.pdf',f'{R}/catalogue/THE_WORK_Christian_Torres_del_Toro.pdf')
os.makedirs(f'{R}/about',exist_ok=True); shutil.copy(f'{U}/5ba90dc2-Seeing_the_Image_Before_It_Is_Real_Thread.pdf',f'{R}/about/Seeing_the_Image_Before_It_Is_Real.pdf')
json.dump({str(k):v for k,v in paths.items()},open('/home/claude/build/paths.json','w'),ensure_ascii=False)
json.dump({str(k):v for k,v in S.items()},open('/home/claude/build/sources.json','w'),ensure_ascii=False)
json.dump({str(k):v for k,v in cnt.items()},open('/home/claude/build/cnt.json','w'))
print(cnt)
