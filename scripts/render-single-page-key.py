"""Create a single, vector 24 × 36-inch sheet of the complete word/image key."""
import json
from pathlib import Path
from xml.sax.saxutils import escape

import pymupdf
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas
from reportlab.platypus import Paragraph

OUT = Path("generated-artifacts/rulebook")
data = json.loads((OUT / "image-key.json").read_text())
entries = data["key"] + [{
    "motif": "abstract signal", "words": [], "rows": data["fallback"],
}]
pdfmetrics.registerFont(TTFont("SiteMono", str(OUT / "DMMono-Regular.ttf")))
W, H, M = 1728, 2592, 72
PAPER, INK, MUTED, LINE = [
    HexColor(color) for color in ("#f3f1ec", "#25241f", "#77746e", "#d6d3cc")
]
path = OUT / "word-image-key-one-page.pdf"
c = canvas.Canvas(str(path), pagesize=(W, H))
c.setTitle("word / image key — complete single-page edition")
c.setAuthor("McCauley Bair")
c.setFillColor(PAPER)
c.rect(0, 0, W, H, fill=1, stroke=0)
c.setFillColor(MUTED)
c.setFont("SiteMono", 9)
c.drawString(M, H - 65, "CREATIVE CRYPTOGRAPHY / THE COMPLETE CONDITIONAL LIBRARY")
c.setFillColor(INK)
c.setFont("SiteMono", 24)
c.drawString(M, H - 111, "word / image key.")
style = ParagraphStyle(
    "words", fontName="SiteMono", fontSize=9, leading=13, textColor=INK,
)


def paragraph(text, x, top, width):
    p = Paragraph(escape(text), style)
    _, height = p.wrap(width, H)
    p.drawOn(c, x, top - height)
    return top - height


paragraph(
    "if a poem contains a listed word, its image becomes a candidate. the highest-scoring subject wins; "
    "title words count more. each drawing can vary in drift, darkness, and spacing.",
    M, H - 139, 1120,
)
columns, rows, gap = 6, 8, 24
cell_width = (W - M * 2 - gap * (columns - 1)) / columns
grid_top, grid_bottom = H - 210, 112
cell_height = (grid_top - grid_bottom) / rows
for index, entry in enumerate(entries):
    col, row = index % columns, index // columns
    x, top = M + col * (cell_width + gap), grid_top - row * cell_height
    c.setStrokeColor(LINE)
    c.setLineWidth(.45)
    c.line(x, top, x + cell_width, top)
    c.setFillColor(MUTED)
    c.setFont("SiteMono", 9)
    c.drawString(x, top - 22, f"{index + 1:02d} / {entry['motif'].upper()}")
    c.setFillColor(INK)
    text = c.beginText(x, top - 49)
    text.setFont("SiteMono", 9.7)
    text.setLeading(11)
    for line in entry["rows"]:
        assert pdfmetrics.stringWidth(line, "SiteMono", 9.7) <= cell_width
        text.textLine(line)
    c.drawText(text)
    words = ("words / " + ", ".join(entry["words"])) if entry["words"] else (
        "no matching subject word / a repeatable abstract signal is generated "
        "from the poem. this is one example, not a fixed picture."
    )
    bottom = paragraph(words, x, top - 177, cell_width)
    assert bottom > top - cell_height + 12, (entry["motif"], bottom)

c.setStrokeColor(LINE)
c.line(M, 79, W - M, 79)
c.setFillColor(MUTED)
c.setFont("SiteMono", 9)
c.drawString(M, 51, "mccauley bair / technology a")
c.drawRightString(W - M, 51, "43 WORD–IMAGE RULES + THE ABSTRACT FALLBACK / 24 × 36 IN")
c.save()

with pymupdf.open(path) as doc:
    assert len(doc) == 1
    page = doc[0]
    assert tuple(page.rect) == (0, 0, W, H)
    assert not page.get_images()
    for block in page.get_text("dict")["blocks"]:
        assert page.rect.contains(pymupdf.Rect(block["bbox"]))
    page.get_pixmap(matrix=pymupdf.Matrix(.75, .75)).save(
        OUT / "word-image-key-one-page-preview.png"
    )
print(f"Created and validated {path}: one vector page, 24 × 36 inches, {len(entries)} entries.")
