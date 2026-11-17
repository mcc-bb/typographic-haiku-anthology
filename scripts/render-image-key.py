"""Render a visual word/image dictionary plus a grid of the current anthology."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph

OUT = Path("generated-artifacts/rulebook")
data = json.loads((OUT / "image-key.json").read_text())
pdfmetrics.registerFont(TTFont("SiteMono", str(OUT / "DMMono-Regular.ttf")))
PAPER, INK, MUTED, LINE = map(HexColor, ("#f3f1ec","#25241f","#77746e","#d6d3cc"))
style = ParagraphStyle("small",fontName="SiteMono",fontSize=7,leading=10,textColor=INK)
W,H = 612,792
c = canvas.Canvas(str(OUT/"word-image-key.pdf"),pagesize=(W,H))
c.setTitle("word / image key")
c.setAuthor("McCauley Bair")
number = 0


def page(title,label,width=W,height=H):
    global number
    if number:
        c.showPage()
    c.setPageSize((width,height))
    number += 1
    c.setFillColor(PAPER)
    c.rect(0,0,width,height,fill=1,stroke=0)
    c.setFillColor(MUTED)
    c.setFont("SiteMono",7)
    c.drawString(40,height-35,label.upper())
    c.setFillColor(INK)
    c.setFont("SiteMono",13)
    c.drawString(40,height-62,title)
    c.setFillColor(MUTED)
    c.setFont("SiteMono",6.5)
    c.drawString(40,25,"mccauley bair / technology a")
    c.drawRightString(width-40,25,f"{number:02d} / creative cryptography")


def paragraph(text,x,y,width):
    p=Paragraph(escape(text),style)
    _,height=p.wrap(width,1000)
    p.drawOn(c,x,y-height)
    return y-height


entries = data["key"] + [{
    "motif":"abstract signal",
    "words":[],
    "rows":data["fallback"],
}]
for index,entry in enumerate(entries):
    if index%6==0:
        page("word / image key.", "conditional library / words become drawings")
        paragraph("any listed cue can select its image. the highest-scoring subject wins; "
                  "title cues count more. images below show the shared templates; each poem can vary their drift, darkness, and spacing.",
                  40,H-82,532)
    column=(index%6)%2
    row=(index%6)//2
    x=40+column*274
    y=H-137-row*205
    c.setFillColor(MUTED)
    c.setFont("SiteMono",7)
    c.drawString(x,y,f"{index+1:02d} / {entry['motif'].upper()}")
    c.setFillColor(INK)
    t=c.beginText(x,y-17)
    t.setFont("SiteMono",7.4)
    t.setLeading(8.1)
    for line in entry["rows"]:
        t.textLine(line)
    c.drawText(t)
    text="words / "+", ".join(entry["words"]) if entry["words"] else (
        "if no subject word matches / a repeatable abstract signal is generated from the poem. this is one example, not a fixed picture.")
    bottom=paragraph(text,x,y-115,248)
    assert bottom > y-196,(entry["motif"],bottom,y)

# One larger landscape page keeps all ten actual website screenshots together.
GW,GH=1190,842
page("one anthology. the same functions, repeated.", "loops + functions / all ten current poems",GW,GH)
y=paragraph("for each poem, the code calls the same subject, emotion, variation, and portrait functions. "
            "the archive repeats one card component for the whole collection. inside each portrait, loops draw its rows "
            "and individual characters. different text enters the same rule set; the image changes while the structure repeats.",
            40,GH-85,GW-80)
site=Image.open(OUT/"site-full.jpg")
ys=[1100,1426,1752,2078,2404]
for i,poem in enumerate(data["poems"]):
    source_x=68 if i%2==0 else 728
    source_y=ys[i//2]
    crop=site.crop((source_x,source_y,source_x+644,source_y+310))
    path=OUT/f"grid-poem-{i+1}.png"
    crop.save(path)
    col,row=i%4,i//4
    x=40+col*281
    top=GH-148-row*207
    width=267
    height=width*crop.height/crop.width
    c.drawImage(str(path),x,top-height,width=width,height=height)
    v=poem["variables"]
    paragraph(f"{i+1:02d} / {poem['title']}  ->  {v['motif']}",x,top-height-12,width)
    paragraph(f"emotion / {v['emotion']}   opacity / {v['opacity']:.2f}   "
              f"drift / {v['drift']}   rhythm / {v['rhythm']:.2f}",x,top-height-27,width)
c.save()
import pymupdf
with pymupdf.open(OUT/"word-image-key.pdf") as full:
    grid=pymupdf.open()
    grid.insert_pdf(full,from_page=len(full)-1,to_page=len(full)-1)
    grid.set_metadata({"title":"one anthology. the same functions, repeated.","author":"McCauley Bair"})
    grid.save(OUT/"anthology-output-grid.pdf")
    grid.close()
print(f"Created {number} pages: {OUT/'word-image-key.pdf'}")
