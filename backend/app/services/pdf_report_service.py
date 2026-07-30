from __future__ import annotations

from datetime import datetime
from io import BytesIO
import textwrap

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfmetrics import stringWidth


PAGE_W, PAGE_H = A4
MARGIN_X = 42
TOP = 54
BOTTOM = 46
CONTENT_W = PAGE_W - (MARGIN_X * 2)

BG = colors.HexColor("#f8fafc")
INK = colors.HexColor("#0f172a")
MUTED = colors.HexColor("#64748b")
LINE = colors.HexColor("#dbe3ef")
ACCENT = colors.HexColor("#1d4ed8")
ACCENT_SOFT = colors.HexColor("#dbeafe")
HEADER_BG = colors.HexColor("#0f172a")
WHITE = colors.white


def _clean_text(value: object) -> str:
    if value is None:
        return ""
    text = str(value)
    text = text.replace("**", "")
    text = text.replace("__", "")
    text = text.replace("•", "-")
    return " ".join(text.split())


def _wrap_lines(text: str, font_name: str, font_size: int, max_width: float):
    words = _clean_text(text).split()
    if not words:
        return [""]

    lines: list[str] = []
    current = words[0]
    for word in words[1:]:
        trial = f"{current} {word}"
        if stringWidth(trial, font_name, font_size) <= max_width:
            current = trial
        else:
            lines.append(current)
            current = word
    lines.append(current)
    return lines


def _draw_wrapped_text(
    c: canvas.Canvas,
    text: str,
    x: float,
    y: float,
    max_width: float,
    font_name: str = "Helvetica",
    font_size: int = 10,
    leading: int = 14,
    color=INK,
):
    c.setFont(font_name, font_size)
    c.setFillColor(color)
    lines = []
    for paragraph in _clean_text(text).split("\n"):
        if not paragraph.strip():
            lines.append("")
            continue
        lines.extend(_wrap_lines(paragraph, font_name, font_size, max_width))

    yy = y
    for line in lines:
        c.drawString(x, yy, line)
        yy -= leading
    return yy


def _section_title(c: canvas.Canvas, title: str, y: float):
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 13)
    c.drawString(MARGIN_X, y, title)
    c.setStrokeColor(LINE)
    c.setLineWidth(0.9)
    c.line(MARGIN_X, y - 6, PAGE_W - MARGIN_X, y - 6)
    return y - 26


def _card(
    c: canvas.Canvas,
    x: float,
    y: float,
    w: float,
    h: float,
    title: str,
    value: str,
    subtitle: str = "",
):
    c.setFillColor(WHITE)
    c.setStrokeColor(LINE)
    c.roundRect(x, y - h, w, h, 12, fill=1, stroke=1)
    c.setFillColor(MUTED)
    c.setFont("Helvetica-Bold", 7.3)
    c.drawString(x + 12, y - 18, title.upper())
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 19)
    c.drawString(x + 12, y - 42, _clean_text(value))
    if subtitle:
        c.setFillColor(MUTED)
        c.setFont("Helvetica", 8)
        c.drawString(x + 12, y - 58, subtitle)


def _table_row(
    c: canvas.Canvas,
    y: float,
    label: str,
    value: object,
    label_w: float = 170,
    value_w: float = 240,
):
    row_h = 34
    c.setFillColor(WHITE)
    c.setStrokeColor(LINE)
    c.roundRect(MARGIN_X, y - row_h, label_w + value_w, row_h, 8, fill=1, stroke=1)
    c.setFillColor(BG)
    c.roundRect(MARGIN_X, y - row_h, label_w, row_h, 8, fill=1, stroke=0)
    c.setFillColor(MUTED)
    c.setFont("Helvetica", 9)
    c.drawString(MARGIN_X + 12, y - 21, label)
    c.setFillColor(INK)
    c.setFont("Helvetica-Bold", 10)
    c.drawString(MARGIN_X + label_w + 12, y - 21, _clean_text(value))
    return y - row_h - 8


def _list_item(c: canvas.Canvas, y: float, idx: int, text: str):
    num_w = 20
    line_h = 15
    max_text_width = CONTENT_W - num_w - 28
    text_lines = _wrap_lines(text, "Helvetica", 9.4, max_text_width)
    block_h = max(line_h * len(text_lines) + 18, 34)

    c.setFillColor(WHITE)
    c.setStrokeColor(LINE)
    c.roundRect(MARGIN_X, y - block_h, CONTENT_W, block_h, 12, fill=1, stroke=1)
    c.setFillColor(ACCENT_SOFT)
    c.circle(MARGIN_X + 16, y - 16, 10, fill=1, stroke=0)
    c.setFillColor(ACCENT)
    c.setFont("Helvetica-Bold", 8.5)
    c.drawCentredString(MARGIN_X + 16, y - 19, f"{idx:02d}")
    c.setFillColor(INK)
    c.setFont("Helvetica", 9.6)
    ty = y - 16
    for line in text_lines:
        c.drawString(MARGIN_X + 36, ty, line)
        ty -= line_h
    return y - block_h - 8


def generate_company_pdf(report: dict):
    buffer = BytesIO()
    c = canvas.Canvas(buffer, pagesize=A4)

    def render_page(page_num: int):
        c.setFillColor(BG)
        c.rect(0, 0, PAGE_W, PAGE_H, fill=1, stroke=0)

        c.setFillColor(HEADER_BG)
        c.rect(0, PAGE_H - 72, PAGE_W, 72, fill=1, stroke=0)
        c.setFillColor(WHITE)
        c.setFont("Helvetica-Bold", 8)
        c.drawString(MARGIN_X, PAGE_H - 26, "VECTORCOMPLIANCE AI")
        c.setFont("Helvetica-Bold", 20)
        c.drawString(MARGIN_X, PAGE_H - 46, "Executive Compliance Assessment")
        c.setFont("Helvetica", 9)
        c.setFillColor(colors.HexColor("#c7d2fe"))
        c.drawRightString(
            PAGE_W - MARGIN_X,
            PAGE_H - 28,
            f"Generated {datetime.now().strftime('%d %B %Y %H:%M')}",
        )
        c.drawRightString(
            PAGE_W - MARGIN_X,
            PAGE_H - 44,
            "Confidential executive report",
        )

        c.setStrokeColor(LINE)
        c.setLineWidth(0.8)
        c.line(MARGIN_X, PAGE_H - 84, PAGE_W - MARGIN_X, PAGE_H - 84)

        c.setFillColor(INK)
        c.setFont("Helvetica-Bold", 18)
        c.drawString(MARGIN_X, PAGE_H - 108, _clean_text(report["company"]))
        c.setFont("Helvetica", 9)
        c.setFillColor(MUTED)
        c.drawString(MARGIN_X, PAGE_H - 124, "Premium compliance snapshot for leadership review")

        card_y = PAGE_H - 140
        _card(c, MARGIN_X, card_y, 145, 72, "Overall Score", f"{report['overall_score']}%")
        _card(c, MARGIN_X + 156, card_y, 145, 72, "Grade", report.get("grade", "N/A"))
        _card(c, MARGIN_X + 312, card_y, 145, 72, "Documents", report["total_documents"])
        _card(c, MARGIN_X + 468, card_y, 145, 72, "Controls", report["total_controls"])

        y = card_y - 96
        y = _section_title(c, "Executive Summary", y)
        summary = _clean_text(report.get("executive_summary", ""))
        y = _draw_wrapped_text(c, summary, MARGIN_X, y, CONTENT_W, font_size=10, leading=16, color=INK) - 12

        y = _section_title(c, "Key Coverage", y)
        y = _table_row(c, y, "Total controls", report["total_controls"])
        y = _table_row(c, y, "Verified evidence", report["verified_evidence"])
        y = _table_row(c, y, "Pending evidence", report["pending_evidence"])

        y = _section_title(c, "Risk Summary", y)
        risk_total = int(report["risks"]["high"]) + int(report["risks"]["medium"]) + int(report["risks"]["low"])
        y = _table_row(c, y, "High risk", report["risks"]["high"])
        y = _table_row(c, y, "Medium risk", report["risks"]["medium"])
        y = _table_row(c, y, "Low risk", report["risks"]["low"])
        y = _table_row(c, y, "Total risks", risk_total)

        recommendations = [
            _clean_text(item)
            for item in report.get("recommendations", [])
            if _clean_text(item)
        ]
        if recommendations:
            y = _section_title(c, "Priority Recommendations", y)
            for idx, rec in enumerate(recommendations[:5], start=1):
                if y < 120:
                    break
                y = _list_item(c, y, idx, rec)

        c.setStrokeColor(LINE)
        c.line(MARGIN_X, 34, PAGE_W - MARGIN_X, 34)
        c.setFillColor(MUTED)
        c.setFont("Helvetica", 8)
        c.drawString(MARGIN_X, 20, "VectorCompliance AI")
        c.drawRightString(PAGE_W - MARGIN_X, 20, f"Page {page_num}")

        return True, len(recommendations)

    render_page(1)
    c.showPage()
    c.save()
    pdf = buffer.getvalue()
    buffer.close()
    return pdf
