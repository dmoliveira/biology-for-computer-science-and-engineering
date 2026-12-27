"""Typeset the two workshop books. Run through scripts/books.js."""

import json
import sys
from io import BytesIO
from pathlib import Path

from fontTools.ttLib import TTFont as VariableFont
from fontTools.varLib.instancer import instantiateVariableFont
from reportlab.graphics import renderPDF
from reportlab.graphics.barcode.qr import QrCodeWidget
from reportlab.graphics.shapes import Drawing
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

W, H = A4
M = 39
C = W - M * 2
R = W - M
ink, green, soft = "#112F29", "#11614E", "#435D53"
teal, tint, ivory = "#297460", "#E9F3EC", "#F6F7EE"
rule, faint, orange, rust = "#B8CFC2", "#D1DED5", "#AF4923", "#FBF1E6"
fields = json.load(sys.stdin)
rows, root = fields["items"], fields["courseURL"]
fonts = {}


def face(name, family, weight):
    src = (
        Path("node_modules/@fontsource-variable")
        / family
        / "files"
        / (family + "-latin-wght-normal.woff2")
    )
    vf = VariableFont(src)
    font = instantiateVariableFont(vf, {"wght": weight})
    font.flavor = None
    # Use distinct instance names to keep the PDF subsets independent.
    for rec in font["name"].names:
        if rec.nameID in {1, 4, 6}:
            rec.string = name.encode(rec.getEncoding())
    fonts[name] = set(font.getBestCmap())
    stream = BytesIO()
    font.save(stream)
    stream.seek(0)
    pdfmetrics.registerFont(TTFont(name, stream))


face("LifeText", "dm-sans", 430)
face("LifeBold", "dm-sans", 700)
face("LifeTitle", "source-serif-4", 610)
regular, bold, serif = fonts


def clean(value):
    return (
        str(value)
        .replace("µm⁻¹", "per µm")
        .replace("−", "-")
        .replace("≈", "about")
        .replace("–", "-")
        .replace("—", "-")
    )


def width(s, f, size):
    return pdfmetrics.stringWidth(clean(s), f, size)


class Book:
    def __init__(self, path, teacher):
        self.pdf = canvas.Canvas(str(path), pagesize=A4, invariant=1, pageCompression=1)
        self.teacher = teacher
        self.name = "Teaching notes" if teacher else "Investigation sheets"
        self.accent = orange if teacher else green
        self.pdf.setTitle("LifeStack | " + self.name)
        self.pdf.setAuthor("LifeStack")
        self.pdf.setSubject(
            f"{len(rows)} comparative biology workshops for computer science and engineering"
        )
        self.pdf.setCreator("LifeStack workshop builder")
        self.pdf.setViewerPreference("DisplayDocTitle", "true")

    def text(self, x, y, s, f=regular, size=11, color=ink, align="left"):
        s = clean(s)
        missing = {c for c in s if ord(c) not in fonts[f]}
        if missing:
            raise ValueError((s, missing))
        c = self.pdf
        c.setFont(f, size)
        c.setFillColor(HexColor(color))
        length = width(s, f, size)
        start = x - ({"left": 0, "center": length / 2, "right": length}[align])
        assert start >= M - 3 and start + length <= R + 3, (s, start, length)
        c.drawString(start, H - y, s)

    def paragraph(self, x, y, s, w=C, f=regular, size=11.3, lh=15.6, color=ink):
        line = ""
        for word in clean(s).split():
            candidate = (line + " " + word).strip()
            if line and width(candidate, f, size) > w:
                self.text(x, y, line, f, size, color)
                y += lh
                line = word
            else:
                line = candidate
        if line:
            self.text(x, y, line, f, size, color)
        return y

    def line(self, x, y, x2, y2, color=rule, thickness=0.7):
        c = self.pdf
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(thickness)
        c.line(x, H - y, x2, H - y2)

    def box(self, x, y, w, h, col, r=6):
        self.pdf.setFillColor(HexColor(col))
        self.pdf.roundRect(x, H - y - h, w, h, r, fill=1, stroke=0)

    def link(self, url, x, y, w, h):
        self.pdf.linkURL(url, (x, H - y - h, x + w, H - y), relative=0, thickness=0)

    def qr(self, x, y, url, side):
        code = QrCodeWidget(
            url,
            barWidth=side,
            barHeight=side,
            barBorder=4,
            barLevel="M",
            barFillColor=HexColor(ink),
        )
        d = Drawing(side, side)
        d.add(code)
        renderPDF.draw(d, self.pdf, x, H - y - side)
        self.link(url, x, y, side, side)

    def brand(self):
        c = self.pdf
        c.saveState()
        c.translate(M + 11, H - 30)
        c.rotate(-31)
        c.scale(0.51, -0.51)
        c.translate(-22, -22)
        c.setStrokeColor(HexColor(green))
        c.setLineCap(1)
        c.setLineWidth(3.7)
        c.bezier(11, 3, 11, 21, 33, 20, 33, 41)
        c.bezier(33, 3, 33, 21, 11, 20, 11, 41)
        c.setLineWidth(2.7)
        for y, half in [(7, 10), (13, 8), (31, 8), (37, 10)]:
            c.line(22 - half, y, 22 + half, y)
        c.restoreState()
        self.text(M + 27, 36, "LifeStack", serif, 19)
        self.link(root, M, 13, 118, 33)
        self.text(R, 33, self.name.upper(), bold, 9.5, self.accent, "right")
        self.line(M, 52, R, 52, rule)

    def footer(self, item=None):
        self.line(M, 796, R, 796, rule)
        if item:
            label = item["lessonTitle"]
            self.text(M, 814, "READ", bold, 8.3, soft)
            self.text(M + 31, 814, label, bold, 9.3, green)
            self.link(root + "#lesson/" + item["lesson"], M, 800, 320, 22)
            self.text(
                R,
                814,
                "Contents   /   " + str(item["number"]).zfill(2) + f" of {len(rows)}",
                bold,
                9,
                soft,
                "right",
            )
            self.pdf.linkRect(
                "Contents", "contents", (R - 110, H - 822, R, H - 801), thickness=0
            )
        else:
            self.text(
                M,
                814,
                "dmoliveira.github.io/biology-for-computer-science-and-engineering/",
                regular,
                9.5,
                green,
            )
            self.link(root + "#workshops", M, 800, 345, 22)
            self.text(R, 814, "CONTENTS", bold, 9, soft, "right")
        self.pdf.showPage()

    def cover(self):
        c = self.pdf
        c.bookmarkPage("contents")
        c.addOutlineEntry("Contents", "contents")
        self.brand()
        title = "Teach with models" if self.teacher else "Biology in pairs"
        self.text(
            M, 88, "BIOLOGY FOR COMPUTER SCIENCE AND ENGINEERING", bold, 9, self.accent
        )
        self.text(M, 138, title, serif, 35)
        lead = (
            f"Use these {len(rows)} comparisons to start a discussion. A useful explanation names the changed input, cites an observation and identifies one limit of the model."
            if self.teacher
            else f"{len(rows)} investigations, each with two trials. Make a prediction, change a setting, then explain the result with numbers, a sketch or a short argument."
        )
        self.paragraph(M, 169, lead, 330, regular, 12, 17)
        img = ImageReader(fields["covers"][int(self.teacher)])
        c.drawImage(
            img, R - 167, H - 226, 175, 157, preserveAspectRatio=True, mask="auto"
        )
        self.box(M, 245, C, 95, rust if self.teacher else tint, 10)
        self.text(
            M + 16,
            267,
            "A 25-MINUTE SESSION" if self.teacher else "HOW TO USE A SHEET",
            bold,
            9,
            self.accent,
        )
        intro = (
            "Allow 4 minutes to predict, 9 to run both trials, 7 to interpret and 5 to extend. Pair a driver with a recorder, then swap roles. Ask for a revision after comparing the evidence. The two panels on each page use the live lab model and link to its exact settings."
            if self.teacher
            else "Choose a title below. Scan the code on the sheet or open a trial by selecting its column heading. Use the data table in the lab. Keep the model settings fixed until you have recorded both trials. Compare your reasoning with a partner or the teaching notes."
        )
        assert self.paragraph(M + 16, 287, intro, C - 32, regular, 10.9, 14.8) <= 325
        self.text(M, 383, "Choose an investigation", serif, 23)
        self.text(R, 380, "SELECT A TITLE TO OPEN", bold, 8.5, soft, "right")
        per_column = (len(rows) + 1) // 2
        row_height = 310 / per_column
        for i, item in enumerate(rows):
            x = M + (C + 19) / 2 * (i // per_column)
            w = (C - 19) / 2
            y = 403 + row_height * (i % per_column)
            self.line(x, y, x + w, y, faint)
            self.text(x, y + 15, str(i + 1).zfill(2), bold, 10, self.accent)
            assert width(item["title"], bold, 10.9) < w - 25, item["title"]
            self.text(x + 25, y + 15, item["title"], bold, 10.9)
            c.linkRect(
                item["title"], item["id"], (x, H - y - row_height, x + w, H - y), thickness=0
            )
        self.line(M, 713, R, 713, faint)
        self.text(M, 736, "The models use illustrative values. Two investigations use field measurements.", regular, 9.8, soft)
        credits = [
            ("Penguins", "Kristen Gorman and Palmer Station LTER. Horst, Hill and Gorman, palmerpenguins (CC0).",
             "https://allisonhorst.github.io/palmerpenguins/reference/penguins.html"),
            ("Iris", "R. A. Fisher (1936). Iris, UCI Machine Learning Repository. Measurements by Edgar Anderson.",
             "https://doi.org/10.24432/C56C76"),
        ]
        for i, (name, credit, url) in enumerate(credits):
            y = 753 + i * 15
            self.text(M, y, name, bold, 9.6, green)
            self.link(url, M, y - 11, 48, 14)
            self.text(M + 54, y, credit, regular, 9.6, soft)
        self.text(M + 54, 783, "CC BY 4.0. Header added, blank line removed. Select the dataset name to open its source.", regular, 9.6, soft)
        self.link("https://creativecommons.org/licenses/by/4.0/", M + 54, 771, 54, 14)
        self.footer()

    def heading(self, w):
        c = self.pdf
        c.bookmarkPage(w["id"])
        n = str(w["number"]).zfill(2)
        c.addOutlineEntry(n + "  " + w["title"], w["id"])
        self.brand()
        self.text(M, 81, n + "    /    " + w["labTitle"].upper(), bold, 10, self.accent)
        size = min(25, 25 * (C - 104) / width(w["title"], serif, 25))
        self.text(M, 115, w["title"], serif, size)
        assert (
            self.paragraph(M, 141, w["question"], C - 102, regular, 11.8, 15.4) <= 176
        )
        self.qr(R - 81, 63, root + "#workshop/" + w["id"], 81)
        self.text(R - 40.5, 154, "Open workshop", bold, 8.4, green, "center")
        self.link(root + "#workshop/" + w["id"], R - 81, 144, 81, 17)

    def sub(self, x, y, s):
        self.text(x, y, s.upper(), bold, 9.6, self.accent)

    def ruled(self, y, rows=2, x=M, w=C, spacing=20):
        for i in range(rows):
            self.line(x, y + i * spacing, x + w, y + i * spacing, rule, 0.55)

    def settings(self, w, y):
        xs = [M + 10, M + 218, M + 375]
        self.box(M, y, C, 23, green, 5)
        for i, label in enumerate(["Setting", "Open trial A", "Open trial B"]):
            self.text(xs[i], y + 15.5, label, bold, 10, "#FFFFFF")
            if i:
                self.link(w["runs"][i - 1]["href"], xs[i] - 7, y, 130, 23)
        y += 23
        for row in w["settings"]:
            changed = row[1] != row[2]
            if changed:
                self.box(M, y, C, 20, tint, 0)
            for i, s in enumerate(row):
                self.text(
                    xs[i],
                    y + 13.8,
                    s,
                    bold if changed else regular,
                    10.3,
                    green if changed else ink,
                )
                assert width(s, bold, 10.3) < [195, 145, 139][i], s
            y += 20
            self.line(M, y, R, y, faint, 0.55)
        return y

    def student_page(self, w):
        self.heading(w)
        self.sub(M, 198, "01    Predict")
        self.text(
            R,
            198,
            "Name  ____________________     Date  __________",
            regular,
            9,
            soft,
            "right",
        )
        self.ruled(220, 2)
        self.sub(M, 268, "02    Compare the two trials")
        self.text(
            R, 268, "The changed settings are in bold.", regular, 9, soft, "right"
        )
        end = self.settings(w, 281)
        last = self.paragraph(M, end + 19, w["observe"], C, regular, 10.9, 14.5)
        y = last + 13
        h = 535 - y
        assert h > 72, (w["id"], h)
        width_box = (C - 13) / 2
        for i, trial in enumerate(["Trial A", "Trial B"]):
            x = M + i * (width_box + 13)
            self.box(x, y, width_box, h, "#F7F9F6", 6)
            self.text(x + 10, y + 17, trial, bold, 9.7, green)
            self.link(w["runs"][i]["href"], x, y, width_box, 22)
            self.ruled(
                y + h - 11 - 19 * int((h - 40) // 19),
                1 + int((h - 40) // 19),
                x + 10,
                width_box - 20,
                19,
            )
        self.sub(M, 562, "03    Explain with evidence")
        last = self.paragraph(M, 582, w["reason"], C, regular, 11.2, 14.5)
        assert last <= 612
        self.ruled(639, 3, spacing=20)
        self.sub(M, 705, "04    Test one more idea")
        last = self.paragraph(M, 725, w["extend"], C, regular, 11.2, 14.5)
        assert last <= 742, (w["id"], last)
        self.ruled(761, 2, spacing=19)
        self.footer(w)

    def teacher_page(self, w):
        self.heading(w)
        self.sub(M, 199, "01    Compare the evidence")
        half = (C - 13) / 2
        changes = [r for r in w["settings"] if r[1] != r[2]]
        fixed = [str(r[0]) + " " + str(r[1]) for r in w["settings"] if r[1] == r[2]]
        for i, run in enumerate(w["runs"]):
            x = M + (half + 13) * i
            self.box(x, 212, half, 205, ivory)
            tag = "A" if i == 0 else "B"
            caption = "  /  ".join(str(s[0]) + " " + str(s[1 + i]) for s in changes)
            self.text(x + 10, 231, tag + "    " + caption, bold, 10.5, green)
            assert width(caption, bold, 10.5) < half - 40, caption
            self.pdf.drawImage(
                run["image"],
                x + 5,
                H - 356,
                half - 10,
                (half - 10) * 270 / 560,
                mask="auto",
            )
            summary = clean(run["summary"])
            # Prefer a complete measurement on each line.
            if " · " in summary and width(summary, bold, 10.6) > half - 20:
                segments = summary.split(" · ")
                lines = []
                for part in segments:
                    if (
                        lines
                        and width(lines[-1] + " · " + part, bold, 10.6) <= half - 20
                    ):
                        lines[-1] += " · " + part
                    else:
                        lines.append(part)
                last = 358.9
                for text in lines:
                    last = self.paragraph(
                        x + 10, last + 14.1, text, half - 20, bold, 10.6, 14.1
                    )
            else:
                last = self.paragraph(x + 10, 373, summary, half - 20, bold, 10.6, 14.1)
            assert last < 406
            self.link(run["href"], x, 212, half, 205)
        if fixed:
            last = self.paragraph(
                M,
                437,
                "Held fixed    " + "   /   ".join(fixed),
                C,
                regular,
                9.6,
                13.5,
                soft,
            )
        else:
            last = self.paragraph(
                M,
                437,
                "Holding out a site also determines which sites remain available for training.",
                C,
                regular,
                9.6,
                13.5,
                soft,
            )
        self.sub(M, 477, "02    Reasoning to listen for")
        last = self.paragraph(M, 500, w["answer"], C, regular, 11.7, 16.3)
        assert last < 562, (w["id"], last)
        self.box(M, 573, C, 79, rust)
        self.sub(M + 14, 593, "A limit worth discussing")
        last = self.paragraph(M + 14, 613, w["pitfall"], C - 28, regular, 11.1, 14.6)
        assert last <= 643
        self.sub(M, 682, "03    Further test")
        last = self.paragraph(M, 704, w["extend"], C, bold, 11.1, 14.8)
        last = self.paragraph(M, last + 23, w["check"], C, regular, 11.3, 15.4)
        assert last < 782, (w["id"], last)
        self.footer(w)

    def write(self):
        self.cover()
        for w in rows:
            if self.teacher:
                self.teacher_page(w)
            else:
                self.student_page(w)
        self.pdf.save()


for teacher, path in enumerate(fields["paths"]):
    Book(path, bool(teacher)).write()
    print(Path(path).name, len(rows) + 1, "pages")
