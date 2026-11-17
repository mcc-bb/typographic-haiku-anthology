"""Render the website's extracted notes as two printable PDF documents."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter, landscape
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph

OUT = Path("generated-artifacts/anthology-notes")
data = json.loads((OUT / "content.json").read_text())
INK = HexColor("#34342f")
MUTED = HexColor("#707068")
PAPER = HexColor("#f5f4ee")
LINE = HexColor("#d5d4cd")
body = ParagraphStyle("body", fontName="Courier", fontSize=9, leading=14, textColor=INK)


def page(c, width, height, title, label, number):
    c.setFillColor(PAPER)
    c.rect(0, 0, width, height, fill=1, stroke=0)
    c.setFillColor(MUTED)
    c.setFont("Courier", 8)
    c.drawString(40, height - 35, label.upper())
    c.setFillColor(INK)
    c.setFont("Courier", 18)
    c.drawString(40, height - 65, title.lower())
    c.setFont("Courier", 7)
    c.setFillColor(MUTED)
    c.drawString(40, 24, "mccauley bair / technology a")
    c.drawRightString(width - 40, 24, f"{number:02d} / creative cryptography")


def paragraph(c, text, x, y, width, style=body):
    p = Paragraph(escape(text), style)
    _, h = p.wrap(width, 1000)
    p.drawOn(c, x, y - h)
    return y - h


c = canvas.Canvas(str(OUT / "rules-behind-the-room.pdf"), pagesize=letter)
c.setTitle("rules behind the room")
page(c, 612, 792, "rules behind the room.", "the system / five core variables", 1)
y = paragraph(c, "Five core variables shape each portrait: motif, emotion, opacity, drift, and rhythm.", 40, 694, 532) - 20
for number, name, role, description in data["variables"]:
    c.setFont("Courier", 8)
    c.setFillColor(MUTED)
    c.drawString(40, y, f"{number.upper()} / {role}")
    c.setFont("Courier", 13)
    c.setFillColor(INK)
    c.drawString(40, y - 21, name)
    y = paragraph(c, description, 40, y - 32, 532) - 22
y = paragraph(c, "available motifs / " + ", ".join(data["motifs"]), 40, y, 532) - 14
paragraph(c, "abstract feeling / " + ", ".join(data["emotions"]), 40, y, 532)
c.showPage()
page(c, 612, 792, "rules behind the room.", "plain-language rules / transformations", 2)
y = 694
for rule in data["rules"]:
    y = paragraph(c, rule, 40, y, 532) - 20
y -= 5
y = paragraph(c, "separate from the five variables", 40, y, 532) - 16
y = paragraph(c, "scale / transformation — The five study outcomes deliberately step from 0.78× to 1.14×.", 40, y, 532) - 18
paragraph(c, "focus / interaction — Portraits remain visible. Hovering a card or focusing its controls gently shifts the drawing while the poem stays readable.", 40, y, 532)
c.save()

w, h = landscape(letter)
c = canvas.Canvas(str(OUT / "different-messages-related-language.pdf"), pagesize=(w, h))
c.setTitle("different messages, related language")
page(c, w, h, "different messages, related language.", "five outcomes / same system", 1)
card_w, card_h = 226, 222
for i, study in enumerate(data["studies"]):
    x = 40 + (i % 3) * 243
    top = h - 96 - (i // 3) * 237
    c.setStrokeColor(LINE)
    c.rect(x, top - card_h, card_w, card_h, fill=0, stroke=1)
    c.setFillColor(MUTED)
    c.setFont("Courier", 7)
    c.drawString(x + 13, top - 17, f"OUTCOME / {i+1:02d}     SCALE / {study['scale']:.2f}x")
    c.setFillColor(INK)
    c.setFont("Courier", 12)
    c.drawString(x + 13, top - 42, study["title"].lower())
    for line_index, line in enumerate(study["lines"]):
        c.setFont("Courier", 7.5)
        c.drawString(x + 13, top - 62 - line_index * 12, line)
    variables = study["variables"]
    c.saveState()
    c.setFillAlpha(variables["opacity"])
    c.setFillColor(INK)
    text = c.beginText(x + 13, top - 114)
    size = 7 * study["scale"]
    text.setFont("Courier", size)
    text.setLeading(size * 1.1)
    text.setCharSpace(-0.14 * variables["rhythm"] * size)
    for row in study["rows"]:
        text.textLine(row)
    c.drawText(text)
    c.restoreState()
c.save()
print("Created both PDFs in", OUT)
