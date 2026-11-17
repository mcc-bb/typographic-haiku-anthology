"""A vector 24 x 36 inch print adaptation of the anthology website."""
import json
import sys
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.graphics import renderPDF

OUT=Path("generated-artifacts/poster")
data=json.loads((OUT/"content.json").read_text())
URL=sys.argv[1]
if not URL.startswith("https://"):
    raise ValueError("A verified HTTPS publication URL is required")
fontdir=Path("generated-artifacts/rulebook")
pdfmetrics.registerFont(TTFont("DMMono",str(fontdir/"DMMono-Regular.ttf")))
pdfmetrics.registerFont(TTFont("DMMonoItalic",str(fontdir/"DMMono-Italic.ttf")))
W,H=24*72,36*72
M=96
PAPER=HexColor("#f3f1ec")
INK=HexColor("#34332f")
SOFT=HexColor("#77746e")
RULE=HexColor("#cbc8c1")
CARD=HexColor("#f8f7f3")
ACCENT=HexColor("#b29a5f")
c=canvas.Canvas(str(OUT/"small-poems-poster-24x36-smaller-title.pdf"),pagesize=(W,H),pageCompression=1)
c.setTitle("small poems. strange portraits. / 24 x 36")
c.setAuthor("McCauley Bair")
c.setSubject("The Typographic Haiku Anthology, adapted for print")
c.setFillColor(PAPER)
c.rect(0,0,W,H,fill=1,stroke=0)


def text(value,x,y,size=18,color=INK,font="DMMono"):
    c.setFont(font,size)
    c.setFillColor(color)
    c.drawString(x,y,value)


def label(value,x,y,size=11):
    t=c.beginText(x,y)
    t.setFont("DMMono",size)
    t.setCharSpace(1.4)
    t.setFillColor(SOFT)
    t.textOut(value.upper())
    c.drawText(t)


def paragraph(value,x,y,width,size=19,leading=29,color=INK):
    style=ParagraphStyle("poster",fontName="DMMono",fontSize=size,leading=leading,textColor=color)
    p=Paragraph(escape(value),style)
    _,height=p.wrap(width,1000)
    p.drawOn(c,x,y-height)
    return y-height


def line(x1,y,x2,color=RULE,width=.65):
    c.setStrokeColor(color)
    c.setLineWidth(width)
    c.line(x1,y,x2,y)


def ascii_art(rows,x,y,size=10,leading=None,rotation=0,opacity=1,rhythm=0,stagger=False):
    c.saveState()
    c.translate(x,y)
    c.rotate(rotation)
    c.setFillAlpha(opacity)
    c.setFillColor(INK)
    for i,row in enumerate(rows):
        t=c.beginText(3.6 if stagger and i%2==0 else 0,-i*(leading or size*1.12))
        t.setFont("DMMono",size)
        t.setCharSpace(-.14*rhythm*size)
        t.textOut(row)
        c.drawText(t)
    c.restoreState()


# Small editorial header; no browser chrome or inactive web controls.
label("001 — creative cryptography",M,2490,12)
text("mccauley bair — technology a",M,2466,12,SOFT)
label("a public room / an open archive",1200,2490,10)

# Restrained title and the same small envelope as the site.
c.setFillColor(ACCENT)
c.circle(M+3,2362,2.2,fill=1,stroke=0)
label("public room / open archive",M+18,2358,10)
text("small poems.",M,2312,32)
text("strange portraits.",M,2278,32,SOFT,"DMMonoItalic")
envelope=[
    ".-------------.",
    "|\\           /|",
    "|  \\       /  |",
    "|    \\___/    |",
    "|   /     \\   |",
    "|__/_______\\__|",
]
ascii_art(envelope,510,2320,9,10.5)
text("<3",544,2308,7.5)
paragraph("a living anthology of three-line signals. type a haiku; "
          "we translate its words into a portrait made of keyboard marks.",
          M,2237,600,17,25)
label("read / write / submit",M,2129,9)
label("the room is yours",M,2114,9)

# Loose decorative cluster, kept separate from the archive.
ascii_art(data["butterfly"],1060,2327,9.7,10.8,rotation=8,opacity=.91)
ascii_art(data["heart"],1390,2215,7.9,8.8,rotation=-9,opacity=.91)
snow=[
    (931,2355,"*",12),(1084,2392,".",13),(1260,2348,".",10),
    (1454,2380,"*",11),(1562,2278,".",14),(982,2191,".",13),
    (1197,2227,"*",11),(1533,2080,".",14),(1021,2035,"*",11),
    (1300,2014,".",14),(1436,1981,"*",12),(927,2098,".",13),
    (1566,2184,"*",9),(1160,1970,".",12),(1365,2282,".",11),
]
for x,y,char,size in snow:
    text(char,x,2400+(y-2400)*.7,size*.85,SOFT)
for x,y in [(1271,2248),(969,2116),(1494,2304)]:
    ascii_art(["  |  ","--+--","  |  "],x,2400+(y-2400)*.7,5.4,6,opacity=.8)

# One orderly grid: all ten poems, without duplicated screenshots.
label("the anthology / all signals",M,2039,11)
text("read the room.",M,2000,25)
cw,ch,gap=756,190,24
top=1950
for i,poem in enumerate(data["poems"]):
    col,row=i%2,i//2
    x=M+col*(cw+gap)
    y=top-row*(ch+54)
    c.setFillColor(CARD)
    c.setStrokeColor(RULE)
    c.setLineWidth(.6)
    c.rect(x,y-ch,cw,ch,fill=1,stroke=1)
    label(f"{i+1:03d} / field note",x+26,y-25,9.5)
    text(poem["title"],x+26,y-62,21)
    for j,poem_line in enumerate(poem["lines"]):
        text(poem_line,x+26,y-94-j*25,18)
    label(f"{poem['author']} · sep {poem['day']:02d}, 2026",x+26,y-170,8.1)
    v=poem["variables"]
    ascii_art(poem["rows"],x+495,y-70,9.7,9.6,opacity=max(v["opacity"],.79),
              rhythm=v["rhythm"],stagger=True)
line(M,744,W-M)
label("archive / 010 poems",M,718,10)
label("format / 3 lines, no noise",1295,718,9)

# Submission becomes a writable invitation and a real path to the live form.
label("your turn / transmission",M,636,11)
text("make a mark that can",M,595,23)
text("be read twice.",M,565,23)
paragraph("first as language. then as a portrait made of keyboard marks. "
          "use the line breaks you mean.",M,528,600,18,27)
ascii_art(data["artist"],M,398,11.5,13.5)

fx,fy,fw,fh=876,650,756,463
c.setFillColor(CARD)
c.setStrokeColor(RULE)
c.rect(fx,fy-fh,fw,fh,fill=1,stroke=1)
label("transmission / new",fx+28,fy-29,10)
text("leave three lines here.",fx+28,fy-66,24)
line(fx+28,fy-86,fx+fw-28)
label("01 / title",fx+28,fy-117,9)
line(fx+28,fy-153,fx+fw-28)
label("02 / the poem",fx+28,fy-186,9)
for i,y in enumerate([fy-227,fy-273,fy-319]):
    text(f"{i+1:02d}",fx+28,y+7,8,SOFT)
    line(fx+60,y,fx+fw-28)
label("03 / byline (optional)",fx+28,fy-355,9)
line(fx+28,fy-391,fx+fw-28)
text("take your words to the room. scan to submit.",fx+28,fy-433,10,SOFT)

qr=QrCodeWidget(URL.rstrip("/")+"/#submit",barLevel="M",barFillColor=INK,barBorder=4)
bounds=qr.getBounds()
qw,qh=bounds[2]-bounds[0],bounds[3]-bounds[1]
size=108
d=Drawing(size,size,transform=[size/qw,0,0,size/qh,0,0])
d.add(qr)
renderPDF.draw(d,c,660,243)
label("add yours",658,224,8)
c.linkURL(URL.rstrip("/")+"/#submit",(650,216,778,355),relative=0,thickness=0)

# Footer and live link, instead of a nonfunctional print button.
line(M,125,W-M)
label("001 — creative cryptography",M,91,10)
text(URL.removeprefix("https://"),M,67,10,SOFT)
label("open to all careful typists",1285,91,9)
c.linkURL(URL,(M,62,M+560,82),relative=0,thickness=0)
c.save()
print("Created",OUT/"small-poems-poster-24x36-smaller-title.pdf")
