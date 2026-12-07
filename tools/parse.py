import re, json
t=open('/home/claude/work/thework.txt').read().replace('\x0c','\n')
titles=["CHILDREN OF THE INN","RYAN BLACK: THE RECENT WAR ON DRUGS","99X","TOO FAR GONE","THE BRILLIANT BLUE BOOK","FLORIDA ON GAME","SCHOOL OF JUSTICE BAD JOKES","THE 650 SCAN","DEBRIS FIELD: I-95","ELECTRIC SLIDE: RISE OF PHOENIX","OUT OF NOTHING","MIAMI NEW LUNGS","INSPIRIENCE","DOS PATIOS","THE RECLAIMED TESTAMENT: THE FOUR","OOLIGHT","IT’S 7AM. DO YOU KNOW IF YOUR CHILD IS","SEED SCHOOL","HUBERT O. SIBLEY","MULA","CIEN CINES CUBANOS","X2 / X²: TWO CHRISTIANS","PALACIO","MOTEL (THE SANCTUARY)","RESIDUE","THE BLACK LETTERS TO JEAN PIERRE","CRUISING EDEN","UNTITLED (MEN ABSORBED BY THE OBJECTS)","BARDO","SAINT SEBASTIAN","RECOVERED","CHRIS2STARZ","THE BOOK OF CHRISTIAN / ARCHIVAL HINGE","THE AQUARIAN TITANS","THE RED BOOK PAIRINGS","ATLAS OF THE WONDERING MIND","THE STAR","THE ABC PHOTOGRAPHY BOOK","MEMORIES.TODAY","THE ANDY GARCIA MEMORIAL","EXCHANGE FOR CHANGE: PRISONER STORIES","BOOK OF LIFE","FIRSTHAND ACCOUNT","VAN GOGH","FEDERICO Y EL PÚBLICO","THE WHITEOUT","CORNEA","COUNT ON ME","BEST FOOT FIRST","VERSION SEVENTEEN","PAPI","WHERE THE WILD THINGS ARE","BIRDS ON WIRES","THE SUNO SONGS AND THE SCORED SONGS","MUSIC-TO-IMAGE PIECES","THE FAITH OF A NATION","COLLECTED LITERARY WORKS","EARTH IS HELL","THE INSTRUMENTS","KILNER SCREENS AND DICYANIN","WORKS IN FREQUENCY","DEL TORO","FELIX GONZALEZ-TORRES, INSTALLED","THE NYC PARADE"]
start=t.index('Work about systems, power')
pos=[]; p=start
for ti in titles:
    m=re.compile(r'(^|\n)'+re.escape(ti)+r'\s*(\n|$)').search(t,p)
    if not m: print('MISS',ti); pos.append(None); continue
    pos.append(m.start()); p=m.end()
end=t.index('Open on the record')
out={}
for i,ti in enumerate(titles):
    a=pos[i]; b=pos[i+1] if i+1<len(titles) else end
    seg=t[a:b]
    lines=[]
    for l in seg.split('\n'):
        s=l.strip()
        if re.match(r'^T H E W O R K',s) or re.fullmatch(r'\d{1,2}',s): continue
        if re.fullmatch(r'(I|II|III|IV|V|VI|VII|VIII|IX|X)',s): continue
        lines.append(s)
    txt='\n'.join(lines)
    # drop trailing section headers that bleed in
    for h in ['IMPORTANT STRUCTURES IN','THE MAKING','LEARNING / TRANSFER','VISUAL MYTHOLOGY SYSTEM /','WITNESS / MEMORY','ENVIRONMENT / MOVING','IMAGE\n','SOUND\n','THE WRITTEN RECORD','PRACTICE\n']:
        pass
    txt=re.sub(r'\n{3,}','\n\n',txt).strip()
    out[i+1]=txt
json.dump(out,open('/home/claude/build/entries.json','w'),ensure_ascii=False,indent=1)
print(out[23][:900]); print('----'); print(out[64][-300:])
