import glob, os, sys
from PIL import Image
Image.MAX_IMAGE_PIXELS=None
from reportlab.lib.pagesizes import landscape, letter
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.utils import ImageReader
from reportlab.platypus import Paragraph, Frame
from reportlab.lib.styles import ParagraphStyle

G='/usr/share/fonts/truetype/google-fonts/ofl/crimsontext/CrimsonText-'
for n,f in [('Cr','Regular'),('CrI','Italic'),('CrSB','SemiBold')]: pdfmetrics.registerFont(TTFont(n,G+f+'.ttf'))
D='/usr/share/fonts/truetype/dejavu/'
pdfmetrics.registerFont(TTFont('Dj',D+'DejaVuSans.ttf')); pdfmetrics.registerFont(TTFont('DjL',D+'DejaVuSans-ExtraLight.ttf')); pdfmetrics.registerFont(TTFont('DjB',D+'DejaVuSans-Bold.ttf'))

T='/tmp/claude-tool-results/ea10abfb-d25e-5658-adb3-8517b1da7823'
PV='/home/claude/christian-torres-del-toro/works/IV-vms-1/23-palacio/previews'
def blob(k): return glob.glob(f'{T}/*-{k}-*.jpg')[0]
O='Palacio Inn, Hialeah'
BP='/mnt/user-data/uploads/Backup Plus/'
D14='February 9, 2014'; D24='February 10, 2024'; PR=O+', print'; BY='by February 2014'
PLATES=[
 ('I',BP+'motel/motel0.jpg',O,D14),('I',BP+'motel/IMG_7692-3.jpg',O,D14),('I',BP+'booook/IMG_7699-3.jpg',O,D14),
 ('I',BP+'motel/IMG_7717-3.jpg',O,D14),('I',BP+'motel/IMG_7719-2.jpg',O,D14),('I',BP+'booook/IMG_7755.jpg',O,D14),
 ('II',BP+'motel/motel111.jpg',PR,BY),('II',BP+'motel/motel44.jpg',PR,BY),('II',BP+'motel/motel55.jpg',PR,BY),
 ('II',BP+'motel/motel33.jpg',PR,BY),('II',BP+'motel/motel22.jpg',PR,BY),('II',BP+'motel/xxx25.jpg',PR,BY),
 ('II',BP+'motel/motel4.jpg',O+', contact strip',BY),
 ('II',BP+'motel/20140211_134848.jpg','Damaged print','photographed February 11, 2014'),
 ('II',BP+'motel/20140211_134911-Pano.jpg','Damaged prints','photographed February 11, 2014'),
 ('III',BP+'booook/IMG_9866.jpg',O,D24),('III',BP+'booook/IMG_9854-Enhanced-NR.jpg',O,D24),('III',BP+'booook/IMG_9898.jpg',O,D24),
 ('III',BP+'IMG_9877-Enhanced-NR.jpg',O,D24),('III',BP+'IMG_9900-Enhanced-NR.jpg',O,D24),('III',BP+'IMG_9906-Enhanced-NR.jpg',O,D24)]
SEC={'I':'I · The motel, open','II':'II · The prints','III':'III · The ruin'}

cache='/home/claude/build/packet/img'; os.makedirs(cache,exist_ok=True)
def img(k):
    src=k if k.startswith('/') else blob(k)
    out=f'{cache}/{os.path.basename(src)}'
    if not os.path.exists(out):
        im=Image.open(src); im.draft('RGB',(2400,2400)); im=im.convert('RGB'); im.thumbnail((2200,2200)); im.save(out,quality=85)
    im=Image.open(out); return out, im.size

BIO=("Christian Torres del Toro received a first camera at ten and was working as a photographer by fourteen. "
 "Torres del Toro holds a BFA in Photography from the University of Florida, studied with María Martínez-Cañas, "
 "and works with a Calumet 4x5 view camera lent by Joseph Tamargo, shooting black and white in camera. "
 "Alongside the studio practice, Torres del Toro is a licensed funeral director, an educator, and the founder of 99X, "
 "a nonprofit serving foster youth and children of incarcerated parents.")
REC=[('2012','First visit to the Palacio Inn, Okeechobee Road, Hialeah, on a February 10 assignment from María Martínez-Cañas.'),
 ('2013','MOTEL (THE SANCTUARY), silver gelatin photographs.'),
 ('2013–2024','Returns to the Palacio Inn each year on February 10, the artist’s birthday.'),
 ('2014','Color photographs of the Palacio in operation (camera date February 9, 2014).'),
 ('2018','<i>Federico y el Público</i> (García Lorca), Miami: creative director; lighting, makeup and costume; production photographs.'),
 ('2024','Photographs of the Palacio in ruin (camera date February 10, 2024).'),
 ('2025–2026','Co-designed and taught a photography and visual-literacy curriculum, Hubert O. Sibley, Miami-Dade.'),
 ('2026–2027','Mentor, Oolite Arts Teen Residency, October 6, 2026 – April 3, 2027.'),
 ('2026','THE WORK: a catalogue of the practice, 64 bodies of work in ten sections (November 27).')]
ALSO=['Founder, 99X.','Founder, Memories.Today: about 30,000 viewers during the COVID-19 pandemic.',
 'MULA (BFA project): single-use cameras sent to anonymous photographers in Cuba.',
 'Installation photograph of a Felix Gonzalez-Torres candy work, published with credit on the Felix Gonzalez-Torres Foundation website.']
Q1=("A Book of Hours on the Palacio Inn, a motel on Okeechobee Road in Hialeah. A February 10, 2012 tourism assignment "
 "from María Martínez-Cañas first brought me there. I returned on my birthday as my world narrowed, until this by-the-hour "
 "space became the only place I called sanctuary. The Palacio Inn was destroyed on my birthday.")
Q2=("Destruction does not end the image. It changes what the image is. In Body by Proxy the place and the body stand in for "
 "each other — proxies for absence, control, damage, endurance, and the attempt to recover authorship.")
W12='01 Void · 02 Fear · 03 Waste · 04 X-ray · 05 Breath · 06 Focus · 07 Jump · 08 Teach · 09 Follow · 10 Photo · 11 Violence · 12 Loyal'
CONTACT='chris2cheese@aol.com  ·  @chris2cheese'
NAME='Christian Torres del Toro'

W,H=landscape(letter)
def build(v,path):
    A = v=='A'
    BG = (1,1,1) if A else (0.05,0.05,0.05)
    FG = (0.08,0.08,0.08) if A else (0.93,0.92,0.90)
    MUT= (0.42,0.42,0.42) if A else (0.55,0.55,0.55)
    SER,SERI,SERB=('Cr','CrI','CrSB') if A else ('Dj','DjL','DjB')
    c=canvas.Canvas(path,pagesize=(W,H)); c.setTitle(f'{NAME} — Palacio ({v})'); c.setAuthor(NAME)
    def page():
        if not A: c.setFillColorRGB(*BG); c.rect(0,0,W,H,stroke=0,fill=1)
    def txt(x,y,s,f,sz,col=FG): c.setFillColorRGB(*col); c.setFont(f,sz); c.drawString(x,y,s)
    def para(x,y,w,h,html,f,sz,lead,col=FG):
        # draws top-aligned at y+h, returns height used
        st=ParagraphStyle('p',fontName=f,fontSize=sz,leading=lead,textColor=col,
            fontNameI=f)
        pp=Paragraph(html,st); _,ph=pp.wrap(w,10000); pp.drawOn(c,x,y+h-ph); return ph
    def flow(x,top,w,html,f,sz,lead,col=FG):
        st=ParagraphStyle('p',fontName=f,fontSize=sz,leading=lead,textColor=col)
        pp=Paragraph(html,st); _,ph=pp.wrap(w,10000); pp.drawOn(c,x,top-ph); return top-ph
    def place(k,x,y,w,h):
        p,(iw,ih)=img(k); s=min(w/iw,h/ih); dw,dh=iw*s,ih*s
        c.drawImage(ImageReader(p),x+(w-dw)/2,y+(h-dh)/2,dw,dh); return x+(w-dw)/2,y+(h-dh)/2,dw,dh
    # cover
    page()
    if A:
        place(BP+'IMG_9906-Enhanced-NR.jpg',W/2-10,72,W/2-62,H-144)
        txt(60,H-110,NAME.upper(),'CrSB',13); txt(60,H-200,'Palacio','CrI',58); txt(60,H-232,'2012–2024','Cr',20,MUT)
        txt(60,H-262,'Hialeah, Florida','Cr',14,MUT); txt(60,72,'Selected plates and record','Cr',11,MUT)
    else:
        p,(iw,ih)=img(BP+'IMG_9906-Enhanced-NR.jpg'); s=max(W/iw,H/ih); c.drawImage(ImageReader(p),(W-iw*s)/2,(H-ih*s)/2,iw*s,ih*s)
        c.setFillColorRGB(0,0,0); c.setFillAlpha(0.55); c.rect(0,0,W*0.46,H,stroke=0,fill=1); c.setFillAlpha(1)
        txt(48,H-80,NAME.upper(),'DjB',11); txt(48,H-170,'PALACIO','DjB',54); txt(48,H-202,'2012–2024  ·  Hialeah, Florida','DjL',14,(0.8,0.8,0.8))
        txt(48,56,'Selected plates and record','DjL',10,(0.8,0.8,0.8))
    c.showPage()
    # record
    page(); L=60; CW=W/2-100; S=1 if A else 0.86
    txt(L,H-62,NAME,SERB,22 if A else 18); txt(L,H-84,'Born in Hialeah, Florida, 1991. Lives and works in Hialeah, Florida.',SERI,12*S,MUT)
    y=flow(L,H-108,CW+40,BIO,SER,11.5*S,15.5*S)
    y-=22; txt(L,y,'RECORD',SERB,9*S,MUT); y-=8
    for d,s in REC:
        flow(L,y,70,d,SERB,10.5*S,13*S); y=flow(L+78,y,CW-38,s.replace('<i>','').replace('</i>',''),SER,10.5*S,13*S)-6
    X2=W/2+30; CW2=W/2-90
    txt(X2,H-62,'CONTACT',SERB,9*S,MUT); txt(X2,H-80,CONTACT,SER,11*S)
    y2=H-130; txt(X2,y2,'ALSO',SERB,9*S,MUT); y2-=8
    for s in ALSO: y2=flow(X2,y2,CW2,s,SER,10.5*S,13*S)-8
    flow(X2,max(y2-30,70),CW2,'Plate dates are the dates recorded in the original files; n.d. where the file carries none.',SERI,8.5*S,11*S,MUT)
    c.showPage()
    # his words
    page()
    txt(60,H-62,'Palacio',SERI if A else SERB,22 if A else 16,FG); txt(60,H-82,'In the artist’s words, from THE WORK, November 27, 2026',SER,10 if A else 8.5,MUT)
    y=flow(60,H-130,W-200,f'“{Q1}”',SERI if A else SER,17 if A else 14,24 if A else 21)
    flow(60,y-36,W-220,f'“{Q2}”',SERI if A else SER,13 if A else 11,18 if A else 16)
    txt(60,118,'Twelve chapters, in strict order',SERB,9 if A else 8,MUT)
    para(60,74,W-120,40,W12,SER,12 if A else 10,16)
    c.showPage()
    # plates
    cur=None
    for i,(sec,k,where,when) in enumerate(PLATES,1):
        page()
        if sec!=cur:
            cur=sec
        if A:
            x,y,dw,dh=place(k,60,78,W-120,H-128)
            txt(60,46,f'{i:02d}',SERB,10); txt(84,46,f'{where}  ·  {when}','Cr',10,MUT)
            c.setFillColorRGB(*MUT); c.setFont('Cr',9); c.drawRightString(W-60,46,SEC[sec])
        else:
            x,y,dw,dh=place(k,24,44,W-48,H-68)
            txt(24,20,f'{i:02d}','DjB',8,(0.75,0.75,0.75)); txt(44,20,f'{where}  ·  {when}','DjL',8,(0.6,0.6,0.6))
            c.setFillColorRGB(0.5,0.5,0.5); c.setFont('DjL',8); c.drawRightString(W-24,20,SEC[sec].upper())
        c.showPage()
    # plate list
    page(); txt(60,H-62,'Plates',SERI if A else SERB,20 if A else 15)
    y=H-100; col=0
    for i,(sec,k,where,when) in enumerate(PLATES,1):
        xx=60+col*(W/2-30)
        txt(xx,y,f'{i:02d}',SERB,10 if A else 8.5); txt(xx+26,y,f'{where}  ·  {when}',SER,10 if A else 8.5)
        y-=19
        if i==11: col=1; y=H-100
    txt(60,90,NAME,SERB,11 if A else 9.5); txt(60,72,CONTACT,SER,10 if A else 9,MUT)
    c.showPage(); c.save()

out=sys.argv[1]
build('A',f'{out}/Torres_del_Toro_Palacio_Curator_Packet_A.pdf')
build('B',f'{out}/Torres_del_Toro_Palacio_Curator_Packet_B.pdf')
print('done')
