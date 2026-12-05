from __future__ import annotations

import html
import re
from pathlib import Path

from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    BaseDocTemplate,
    Frame,
    HRFlowable,
    KeepTogether,
    PageTemplate,
    Paragraph,
    Preformatted,
    Spacer,
    Table,
    TableStyle,
)

ROOT = Path(__file__).resolve().parents[1]
SOURCE_DIR = ROOT / "docs" / "dp6"
OUTPUT_DIR = ROOT / "final-deliverables"

NAVY = colors.HexColor("#1F1C35")
PURPLE = colors.HexColor("#6846E8")
MUTED = colors.HexColor("#6D6880")
PALE = colors.HexColor("#F4F1FF")
LINE = colors.HexColor("#DDD8EE")


def linkify(raw: str) -> str:
    pattern = re.compile(r"\[([^]]+)\]\((https?://[^)]+)\)")
    escaped = html.escape(raw)
    return pattern.sub(lambda m: f'<a href="{m.group(2)}" color="#6846E8">{m.group(1)}</a>', escaped)


class PdfDoc(BaseDocTemplate):
    def __init__(self, filename: str, title: str):
        super().__init__(filename, pagesize=letter, leftMargin=0.58 * inch, rightMargin=0.58 * inch, topMargin=0.62 * inch, bottomMargin=0.55 * inch, title=title, author="HomeHearts")
        frame = Frame(self.leftMargin, self.bottomMargin, self.width, self.height, id="main")
        self.addPageTemplates([PageTemplate(id="normal", frames=[frame], onPage=self.draw_page)])

    def draw_page(self, canvas, doc):
        canvas.saveState()
        canvas.setFillColor(PURPLE)
        canvas.rect(0, letter[1] - 0.13 * inch, letter[0], 0.13 * inch, fill=1, stroke=0)
        canvas.setFillColor(MUTED)
        canvas.setFont("Helvetica", 8)
        canvas.drawString(doc.leftMargin, 0.28 * inch, "HOMEHEARTS  /  DP6 DELIVERY")
        canvas.drawRightString(letter[0] - doc.rightMargin, 0.28 * inch, f"{doc.page}")
        canvas.restoreState()


def styles():
    base = getSampleStyleSheet()
    return {
        "title": ParagraphStyle("title", parent=base["Title"], fontName="Helvetica-Bold", fontSize=25, leading=29, textColor=NAVY, spaceAfter=8),
        "subtitle": ParagraphStyle("subtitle", parent=base["Normal"], fontName="Helvetica", fontSize=10, leading=14, textColor=MUTED, spaceAfter=18),
        "h2": ParagraphStyle("h2", parent=base["Heading2"], fontName="Helvetica-Bold", fontSize=14, leading=18, textColor=PURPLE, spaceBefore=14, spaceAfter=6),
        "h3": ParagraphStyle("h3", parent=base["Heading3"], fontName="Helvetica-Bold", fontSize=10.5, leading=13, textColor=NAVY, spaceBefore=9, spaceAfter=4),
        "body": ParagraphStyle("body", parent=base["BodyText"], fontName="Helvetica", fontSize=9, leading=13, textColor=NAVY, spaceAfter=5),
        "bullet": ParagraphStyle("bullet", parent=base["BodyText"], fontName="Helvetica", fontSize=8.8, leading=12.5, leftIndent=12, firstLineIndent=-8, textColor=NAVY, spaceAfter=3),
        "small": ParagraphStyle("small", parent=base["BodyText"], fontName="Helvetica", fontSize=7.8, leading=10.5, textColor=NAVY),
        "table": ParagraphStyle("table", parent=base["BodyText"], fontName="Helvetica", fontSize=7.1, leading=9.2, textColor=NAVY),
        "table_head": ParagraphStyle("table_head", parent=base["BodyText"], fontName="Helvetica-Bold", fontSize=7.2, leading=9.2, textColor=colors.white),
        "code": ParagraphStyle("code", parent=base["Code"], fontName="Courier", fontSize=7.8, leading=10, textColor=NAVY, backColor=PALE, borderColor=LINE, borderWidth=0.5, borderPadding=6, spaceBefore=3, spaceAfter=7),
    }


def table_block(lines, st):
    rows = []
    for line in lines:
        cells = [cell.strip() for cell in line.strip().strip("|").split("|")]
        if all(set(cell) <= {"-", ":", " "} for cell in cells):
            continue
        rows.append(cells)
    if not rows:
        return Spacer(1, 4)
    count = len(rows[0])
    widths = {2: [1.55 * inch, 5.25 * inch], 3: [1.35 * inch, 1.35 * inch, 4.1 * inch], 4: [1.12 * inch, 1.05 * inch, 1.55 * inch, 3.08 * inch]}.get(count, [6.8 * inch / count] * count)
    data = []
    for row_index, row in enumerate(rows):
        while len(row) < count:
            row.append("")
        style = st["table_head"] if row_index == 0 else st["table"]
        data.append([Paragraph(linkify(cell), style) for cell in row[:count]])
    table = Table(data, colWidths=widths, repeatRows=1, hAlign="LEFT")
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), PURPLE),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("BACKGROUND", (0, 1), (-1, -1), colors.white),
        ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, PALE]),
        ("GRID", (0, 0), (-1, -1), 0.35, LINE),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 5),
        ("RIGHTPADDING", (0, 0), (-1, -1), 5),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    return KeepTogether([table, Spacer(1, 7)])


def build_pdf(source: Path, target: Path):
    st = styles()
    story = []
    lines = source.read_text(encoding="utf-8").splitlines()
    table_lines = []
    first_heading = True
    index = 0
    while index < len(lines):
        line = lines[index]
        if line.startswith("```"):
            code_lines = []
            index += 1
            while index < len(lines) and not lines[index].startswith("```"):
                code_lines.append(lines[index])
                index += 1
            story.append(Preformatted("\n".join(code_lines), st["code"]))
            index += 1
            continue
        if line.startswith("|"):
            table_lines.append(line)
            index += 1
            continue
        if table_lines:
            story.append(table_block(table_lines, st))
            table_lines = []
        if not line.strip():
            story.append(Spacer(1, 2))
        elif line.startswith("# "):
            story.append(Paragraph(linkify(line[2:]), st["title"] if first_heading else st["h2"]))
            first_heading = False
        elif line.startswith("## "):
            story.append(Paragraph(linkify(line[3:]), st["h2"]))
        elif line.startswith("### "):
            story.append(Paragraph(linkify(line[4:]), st["h3"]))
        elif line.startswith("- "):
            story.append(Paragraph("• " + linkify(line[2:]), st["bullet"]))
        elif line.strip() == "---":
            story.append(HRFlowable(width="100%", thickness=0.7, color=LINE, spaceBefore=4, spaceAfter=8))
        else:
            story.append(Paragraph(linkify(line), st["body"]))
        index += 1
    if table_lines:
        story.append(table_block(table_lines, st))
    target.parent.mkdir(parents=True, exist_ok=True)
    PdfDoc(str(target), source.stem).build(story)


if __name__ == "__main__":
    for name in ("Source", "ReadMe", "Team"):
        build_pdf(SOURCE_DIR / f"{name}.md", OUTPUT_DIR / f"{name}.pdf")
    print("built", ", ".join(str(OUTPUT_DIR / f"{name}.pdf") for name in ("Source", "ReadMe", "Team")))
