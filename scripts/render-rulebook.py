"""A small-type PDF rulebook, using real cropped screenshots of the anthology."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from PIL import Image
from reportlab.pdfgen import canvas
from reportlab.lib.colors import HexColor
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import Paragraph
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont

OUT = Path("generated-artifacts/rulebook")
data = json.loads((OUT / "rules.json").read_text())
font_path = OUT / "DMMono-Regular.ttf"
if font_path.exists():
    pdfmetrics.registerFont(TTFont("SiteMono", str(font_path)))
FONT = "SiteMono" if font_path.exists() else "Courier"
PAPER, INK, MUTED = map(HexColor, ("#f3f1ec", "#25241f", "#77746e"))
W, H = 612, 792
M = 44
body = ParagraphStyle("body", fontName=FONT, fontSize=8, leading=12, textColor=INK)
small = ParagraphStyle("small", parent=body, fontSize=7.3, leading=10.5)
c = canvas.Canvas(str(OUT / "small-poems-rulebook.pdf"), pagesize=(W, H))
c.setTitle("small poems. strange portraits. / the rule set")
c.setAuthor("McCauley Bair")
page_number = 0


def page(title, label):
    global page_number
    if page_number:
        c.showPage()
    page_number += 1
    c.setFillColor(PAPER)
    c.rect(0, 0, W, H, fill=1, stroke=0)
    c.setFont(FONT, 7)
    c.setFillColor(MUTED)
    c.drawString(M, H - 40, label.upper())
    c.setFont(FONT, 13)
    c.setFillColor(INK)
    c.drawString(M, H - 70, title)
    c.setFont(FONT, 6.6)
    c.setFillColor(MUTED)
    c.drawString(M, 28, "mccauley bair / technology a")
    c.drawRightString(W - M, 28, f"{page_number:02d} / creative cryptography")
    return H - 102


def para(text, x, y, width, style=body):
    p = Paragraph(escape(text), style)
    _, height = p.wrap(width, 1200)
    p.drawOn(c, x, y - height)
    return y - height


def block(label, text, y):
    c.setFillColor(MUTED)
    c.setFont(FONT, 7)
    c.drawString(M, y, label.upper())
    return para(text, M, y - 12, W - 2 * M) - 20


y = page("small poems. strange portraits.", "the rule set / plain-language notes")
y = para("a poem becomes an image through a local library of keyboard drawings. "
         "the code reads the title and three lines, selects a subject and an emotional register, "
         "then gives the drawing repeatable variations. no ascii-image api or ai image service is used.", M, y, W-2*M) - 22
y = block("01 / conditionals", "if the text contains a recognized subject word, its drawing earns a score. "
          "a subject word in the title earns 3 points; otherwise that same word anywhere in the three lines earns 1. "
          "different matching words add together. repeating a word does not add points. "
          "the highest-scoring subject wins; ties use the first rule in the mapping list. "
          "only one subject drawing appears, not a collage.", y)
y = block("02 / how words are read", "matching ignores capitalization and reads whole english-letter words. "
          "'cat' does not match inside 'scatter'. punctuation separates words. "
          "a keyword can appear on any line: line one is not given priority over line three.", y)
y = block("03 / controlled randomness", "the exact title and all three lines become a numeric seed. "
          "the emotional register limits the ranges; the seed chooses opacity, drift, and rhythm inside them. "
          "identical text gives identical values after reload. changing spelling, capitalization, punctuation, "
          "or word order may change those values even when the selected drawing stays the same.", y)
y = block("04 / what stays fixed", "the portrait field is 11 rows by 38 character columns. "
          "the selected subject uses a predefined drawing, fitted to that field; longer rows are cropped and shorter rows padded. "
          "the three poem lines remain readable beside the image. the site accepts three lines, "
          "but does not count syllables or enforce a 5-7-5 structure.", y)
y = block("05 / five core variables", "1. motif: what is drawn.  2. emotion: the feeling read from the words. "
          "3. opacity: how dark the drawing appears.  4. drift: a small left/right character offset. "
          "5. rhythm: the amount of character-spacing compression. emotion modifies a subject; "
          "it does not replace the subject with a face.", y)
y = block("06 / transformations and interaction", "drift shifts template rows by -1, 0, or +1 character. "
          "every other displayed row also has a fixed 4-pixel right offset. "
          "rhythm sets letter spacing to -0.14 times its value, in em units: larger values tighten spacing. "
          "hovering a poem card, or focusing a control inside it, moves the drawing 5 pixels right, "
          "3 pixels up, and rotates it 1 degree. reduced-motion settings disable that movement. "
          "the portrait stays visible at rest; hovering individual letters does not substitute symbols.", y)
y = block("07 / scale, repetition, and word position", "word position does not resize, rotate, or multiply a drawing. "
          "repeated words do not create repeated pictures. archive portraits use a fixed 10-pixel type size "
          "(compact displays use 8 pixels); the layout adapts to the screen. the older five-study demo used "
          "manually assigned scales, not a word-driven scaling rule; that demo is not on the website.", y)
assert y > 44, y

# Mapping pages: generated from the current code, in exact tie-break order.
column_width = 248
y = page("if a word, then an image.", "conditional library / in tie-break order")
x, col = M, 0
for i, rule in enumerate(data["motifs"]):
    title = f"{i+1:02d} / if a {rule['motif']} cue wins, draw {rule['motif']}."
    text = "cues: " + ", ".join(rule["words"]) + "."
    why = "why: " + rule["why"]
    parts = [(title, body), (text, small), (why, small)]
    heights = []
    for content, style in parts:
        p = Paragraph(escape(content), style)
        heights.append(p.wrap(column_width, 1200)[1])
    needed = sum(heights) + 16
    if y - needed < 60:
        if col == 0:
            col, x, y = 1, M + column_width + 28, H - 102
        else:
            y = page("if a word, then an image.", "conditional library / continued")
            col, x = 0, M
    for content, style in parts:
        y = para(content, x, y, column_width, style)
    y -= 16

y = page("a feeling changes the drawing.", "emotional conditionals / controlled ranges")
y = para("emotion is selected separately from the subject. each different emotion keyword scores 3 in the title "
         "plus 1 if it also appears in the poem lines. the highest total wins; ties follow the order below. "
         "without a match, the register is neutral. the ranges below are limits; seeded choices are repeatable. "
         "opacity runs from 0 (invisible) to 1 (fully dark); drift is measured in characters. "
         "rhythm is spacing, not animation speed.", M, y, W-2*M) - 22
start_y = y
emotions = data["emotions"] + [{"emotion":"neutral","words":[]}]
for index, rule in enumerate(emotions):
    if index == 9:
        y = start_y
    x = M if index < 9 else M + column_width + 28
    name = rule["emotion"]
    profile = data["profiles"][name]
    y = para(f"{index+1:02d} / {name}", x, y, column_width) - 3
    y = para("if: " + (", ".join(rule["words"]) if rule["words"] else "no emotion cue matches") + ".", x, y, column_width, small)
    y = para(f"opacity {profile['opacity'][0]:.2f}-{profile['opacity'][1]:.2f}; "
             f"drift {', '.join(str(v) for v in profile['drift'])}; "
             f"rhythm {profile['rhythm'][0]:.2f}-{profile['rhythm'][1]:.2f}.",
             x, y, column_width, small) - 16
    assert y > 54, (name, y)

y = page("when no subject word matches.", "fallback / still a portrait")
y = block("08 / abstract fallback", "if no subject cue scores, the code draws an abstract signal rather than a blank field. "
          "the poem seed selects a radius from 3.20, 3.65, 4.10, or 4.55. "
          "a large ring, a smaller inner ring, horizontal and vertical axes, and sparse signal points create the shape. "
          "the horizontal distance is compressed by 2.15 in the calculation so the ring suits a text grid.", y)
y = block("09 / choosing the marks", "inside that abstract shape, the code combines character codes from the poem "
          "with the current row and column to select keyboard symbols. drift shifts the center horizontally. "
          "an empty title and poem use the phrase 'untitled signal' so the output remains nonblank. "
          "unmatched words and non-english text can still generate a portrait.", y)
y = block("10 / unused focus option", "the generator also has an optional line-focus setting: it can add one character "
          "of shift to alternating template rows, or move an abstract signal's center and change its symbol selection. "
          "the current website does not connect this option to hovering poem lines, so it is not an active word-position rule.", y)
y = block("11 / decorative art", "the envelope, artist, and introductory butterfly, heart, snow, and stars are "
          "fixed decorations. their placement, tilt, and size are design choices, not extra outputs selected from a poem. "
          "they use the same restrained keyboard-mark style as the portraits.", y)
y = block("five outcomes / reading the evidence", "the following five images are actual cropped screenshots from the preview archive, "
          "not recreated cards. all use the same layout and portrait field. captions list the five variables from the same "
          "generator that the website uses. scale is fixed at the archive size for all five.", y)

site = Image.open(OUT / "site-full.jpg")
for index, outcome in enumerate(data["outcomes"]):
    if index % 2 == 0:
        y = page("five poems. one rule set.", "five outcomes / actual website screenshots")
    crop = site.crop(outcome["box"])
    image_path = OUT / f"outcome-{index+1}.png"
    crop.save(image_path)
    c.setFillColor(MUTED)
    c.setFont(FONT, 7)
    c.drawString(M, y, f"OUTCOME {index+1:02d} / {outcome['title'].upper()}")
    image_w = 432
    image_h = image_w * crop.height / crop.width
    c.drawImage(str(image_path), M, y-14-image_h, width=image_w, height=image_h)
    y -= image_h + 28
    v = outcome["variables"]
    y = para(f"1 motif / {v['motif']}     2 emotion / {v['emotion']}     "
             f"3 opacity / {v['opacity']:.3f}", M, y, W-2*M, small) - 3
    y = para(f"4 drift / {v['drift']} characters     5 rhythm / {v['rhythm']:.3f}",
             M, y, W-2*M, small) - 10
    if outcome["title"] == "a hello":
        note = "'butterfly' selects the wings. 'see' also matches eye, but butterfly comes first in a tie."
    elif outcome["title"] == "hello, daisy":
        note = "'daisy' in both title and text selects flower; 'still' selects the calm register."
    elif outcome["title"] == "little rain":
        note = "'rain' in the title selects rain ahead of the weaker 'home' cue."
    elif outcome["title"] == "tiny paws":
        note = "'cat' in the poem selects cat. sleep is not an emotion keyword, so the register is neutral."
    else:
        note = "'moon' in the title selects moon ahead of the weaker 'home' cue."
    y = para(note, M, y, W-2*M, small) - 35
    assert y > 48, y
c.save()
print(f"Created {page_number} pages: {OUT / 'small-poems-rulebook.pdf'}")
