"""PDF report generation using ReportLab."""
from __future__ import annotations

import io
from typing import Any, Dict

from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import (
    SimpleDocTemplate,
    Paragraph,
    Spacer,
    Table,
    TableStyle,
    PageBreak,
)
from reportlab.lib.enums import TA_LEFT, TA_CENTER


def _score_color(score: int) -> colors.Color:
    if score >= 80:
        return colors.HexColor("#10b981")
    if score >= 60:
        return colors.HexColor("#f59e0b")
    if score >= 40:
        return colors.HexColor("#f97316")
    return colors.HexColor("#ef4444")


def _score_label(score: int) -> str:
    if score >= 80:
        return "Excellent"
    if score >= 60:
        return "Good"
    if score >= 40:
        return "Fair"
    return "Poor"


def _make_styles() -> Dict[str, ParagraphStyle]:
    styles = getSampleStyleSheet()
    return {
        "title": ParagraphStyle(
            "title", parent=styles["Title"], fontSize=22, textColor=colors.HexColor("#1e293b"),
            spaceAfter=6, alignment=TA_LEFT,
        ),
        "subtitle": ParagraphStyle(
            "subtitle", parent=styles["Normal"], fontSize=10,
            textColor=colors.HexColor("#64748b"), spaceAfter=18,
        ),
        "h2": ParagraphStyle(
            "h2", parent=styles["Heading2"], fontSize=14,
            textColor=colors.HexColor("#6366f1"), spaceBefore=14, spaceAfter=6,
        ),
        "body": ParagraphStyle(
            "body", parent=styles["BodyText"], fontSize=10,
            textColor=colors.HexColor("#334155"), leading=14, spaceAfter=6,
        ),
        "small": ParagraphStyle(
            "small", parent=styles["BodyText"], fontSize=9,
            textColor=colors.HexColor("#64748b"), leading=12,
        ),
        "score_big": ParagraphStyle(
            "score_big", parent=styles["Title"], fontSize=36,
            textColor=colors.HexColor("#1e293b"), alignment=TA_CENTER, spaceAfter=0,
        ),
        "score_label": ParagraphStyle(
            "score_label", parent=styles["Normal"], fontSize=11,
            textColor=colors.HexColor("#64748b"), alignment=TA_CENTER,
        ),
    }


def _score_bar(score: int, label: str, s: Dict[str, ParagraphStyle]) -> Table:
    bar_color = _score_color(score)
    inner = Table([[""]], colWidths=[score * 1.6 * mm], rowHeights=[8])
    inner.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), bar_color),
        ("BOX", (0, 0), (-1, -1), 0, bar_color),
    ]))
    outer = Table([[inner]], colWidths=[160 * mm], rowHeights=[8])
    outer.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f1f5f9")),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
    ]))
    label_row = Table(
        [[Paragraph(f"<b>{label}</b>", s["body"]),
          Paragraph(f"{score}/100 · {_score_label(score)}", s["small"])]],
        colWidths=[100 * mm, 60 * mm],
    )
    label_row.setStyle(TableStyle([
        ("ALIGN", (1, 0), (1, 0), "RIGHT"),
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 2),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
    ]))
    container = Table([[label_row], [outer]], colWidths=[160 * mm])
    container.setStyle(TableStyle([
        ("LEFTPADDING", (0, 0), (-1, -1), 0),
        ("RIGHTPADDING", (0, 0), (-1, -1), 0),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 0),
    ]))
    return container


def generate_report(repo: Dict[str, Any], analysis: Dict[str, Any]) -> bytes:
    """Render the analysis as a PDF byte string."""
    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf, pagesize=A4,
        leftMargin=20 * mm, rightMargin=20 * mm,
        topMargin=18 * mm, bottomMargin=18 * mm,
        title=f"RepoDoctor Report - {repo.get('full_name','')}",
    )
    s = _make_styles()
    flow = []

    # Header
    flow.append(Paragraph("RepoDoctor AI", s["title"]))
    flow.append(Paragraph(
        f"Repository Health Report · Generated for {repo.get('full_name','')}",
        s["subtitle"],
    ))

    scores = analysis.get("scores", {})
    overall = scores.get("overall", 0)

    # Big score
    score_table = Table(
        [[Paragraph(f"{overall}", s["score_big"])],
         [Paragraph(f"{_score_label(overall)} Health", s["score_label"])]],
        colWidths=[170 * mm],
    )
    score_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ("BOX", (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ("TOPPADDING", (0, 0), (-1, -1), 10),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
    ]))
    flow.append(score_table)
    flow.append(Spacer(1, 8))

    # Repo overview
    flow.append(Paragraph("Repository Overview", s["h2"]))
    overview_data = [
        ["Owner", repo.get("owner", "")],
        ["Name", repo.get("name", "")],
        ["Description", (repo.get("description") or "N/A")[:200]],
        ["Primary Language", repo.get("primary_language") or "N/A"],
        ["Stars", str(repo.get("stars", 0))],
        ["Forks", str(repo.get("forks", 0))],
        ["Open Issues", str(repo.get("open_issues", 0))],
        ["Contributors", str(repo.get("contributors_count", 0))],
        ["License", repo.get("license") or "None"],
        ["Default Branch", repo.get("default_branch", "main")],
        ["URL", repo.get("html_url", "")],
    ]
    overview_table = Table(overview_data, colWidths=[40 * mm, 130 * mm])
    overview_table.setStyle(TableStyle([
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("FONTSIZE", (0, 0), (-1, -1), 9),
        ("TEXTCOLOR", (0, 0), (0, -1), colors.HexColor("#475569")),
        ("TEXTCOLOR", (1, 0), (1, -1), colors.HexColor("#0f172a")),
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#f8fafc")),
        ("GRID", (0, 0), (-1, -1), 0.25, colors.HexColor("#e2e8f0")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("LEFTPADDING", (0, 0), (-1, -1), 6),
        ("RIGHTPADDING", (0, 0), (-1, -1), 6),
        ("TOPPADDING", (0, 0), (-1, -1), 4),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
    ]))
    flow.append(overview_table)

    # Sub-scores
    flow.append(Paragraph("Health Scores", s["h2"]))
    for key, label in [
        ("documentation", "Documentation"),
        ("maintainability", "Maintainability"),
        ("security", "Security"),
        ("activity", "Repository Activity"),
    ]:
        flow.append(_score_bar(scores.get(key, 0), label, s))

    # Summary
    flow.append(Paragraph("AI Summary", s["h2"]))
    flow.append(Paragraph(analysis.get("summary", ""), s["body"]))

    # Technologies
    techs = analysis.get("technologies", [])
    if techs:
        flow.append(Paragraph("Technology Stack", s["h2"]))
        flow.append(Paragraph(", ".join(techs), s["body"]))

    # Strengths
    strengths = analysis.get("strengths", [])
    if strengths:
        flow.append(Paragraph("Strengths", s["h2"]))
        for st in strengths:
            flow.append(Paragraph(f"• {st}", s["body"]))

    # Problems
    problems = analysis.get("problems", [])
    if problems:
        flow.append(PageBreak())
        flow.append(Paragraph("Top Problems & AI Solutions", s["h2"]))
        for i, p in enumerate(problems, 1):
            flow.append(Paragraph(
                f"<b>{i}. {p.get('title','')}</b> "
                f"<font color='#94a3b8'>[{p.get('priority','Medium')} · {p.get('estimated_time','N/A')}]</font>",
                s["body"],
            ))
            if p.get("description"):
                flow.append(Paragraph(f"<i>What:</i> {p['description']}", s["small"]))
            if p.get("why_it_matters"):
                flow.append(Paragraph(f"<i>Why it matters:</i> {p['why_it_matters']}", s["small"]))
            if p.get("solution"):
                flow.append(Paragraph(f"<i>Solution:</i> {p['solution']}", s["small"]))
            flow.append(Spacer(1, 4))

    # Checklist
    checklist = analysis.get("checklist", [])
    if checklist:
        flow.append(Paragraph("Best Practices Checklist", s["h2"]))
        for c in checklist:
            mark = "[x]" if c.get("done") else "[ ]"
            flow.append(Paragraph(f"{mark} {c.get('item','')}", s["body"]))

    # Roadmap
    roadmap = analysis.get("roadmap", [])
    if roadmap:
        flow.append(Paragraph("Improvement Roadmap", s["h2"]))
        for phase in roadmap:
            flow.append(Paragraph(
                f"<b>{phase.get('phase','')}</b> · {phase.get('title','')} · <i>{phase.get('duration','')}</i>",
                s["body"],
            ))
            for item in phase.get("items", []):
                flow.append(Paragraph(f"  • {item}", s["small"]))

    # Recommendations
    recs = analysis.get("recommendations", [])
    if recs:
        flow.append(Paragraph("AI Recommendations", s["h2"]))
        for r in recs:
            flow.append(Paragraph(f"• {r}", s["body"]))

    # Footer note
    flow.append(Spacer(1, 14))
    flow.append(Paragraph(
        "Generated by RepoDoctor AI · This report is for informational purposes only.",
        s["small"],
    ))

    doc.build(flow)
    return buf.getvalue()
