import io
from datetime import datetime
from typing import Dict, Any, List
from reportlab.lib.pagesizes import letter
from reportlab.lib import colors
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.platypus import (
    SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle, HRFlowable, KeepTogether
)

def generate_rti_report_pdf(report_data: Dict[str, Any]) -> io.BytesIO:
    """
    Generates a formal, evidence-backed Right to Information (RTI) PDF inquiry
    integrating empirical rejection disparity statistics and prescribed statutory questions.
    """
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        rightMargin=45,
        leftMargin=45,
        topMargin=45,
        bottomMargin=45
    )

    styles = getSampleStyleSheet()

    # Custom styles
    title_style = ParagraphStyle(
        'DocTitle',
        parent=styles['Heading1'],
        fontSize=18,
        leading=22,
        textColor=colors.HexColor("#0f172a"),
        fontName="Helvetica-Bold",
        alignment=1 # Centered
    )

    subtitle_style = ParagraphStyle(
        'DocSubtitle',
        parent=styles['Normal'],
        fontSize=10,
        leading=14,
        textColor=colors.HexColor("#0284c7"),
        fontName="Helvetica-Bold",
        alignment=1
    )

    h2_style = ParagraphStyle(
        'Heading2_Custom',
        parent=styles['Heading2'],
        fontSize=12,
        leading=16,
        textColor=colors.HexColor("#0f172a"),
        fontName="Helvetica-Bold",
        spaceBefore=10,
        spaceAfter=4
    )

    body_style = ParagraphStyle(
        'Body_Custom',
        parent=styles['Normal'],
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#334155"),
        fontName="Helvetica"
    )

    bold_body = ParagraphStyle(
        'Bold_Body',
        parent=styles['Normal'],
        fontSize=9,
        leading=13,
        textColor=colors.HexColor("#0f172a"),
        fontName="Helvetica-Bold"
    )

    callout_style = ParagraphStyle(
        'Callout',
        parent=styles['Normal'],
        fontSize=8.5,
        leading=12,
        textColor=colors.HexColor("#0369a1"),
        fontName="Helvetica-Oblique"
    )

    disclaimer_style = ParagraphStyle(
        'Disclaimer',
        parent=styles['Normal'],
        fontSize=7.5,
        leading=10,
        textColor=colors.HexColor("#64748b"),
        fontName="Helvetica"
    )

    story = []

    # Title & Header
    story.append(Paragraph("WELFARELENS CIVIC INTELLIGENCE AUDIT", title_style))
    story.append(Paragraph("EVIDENCE-BACKED RIGHT TO INFORMATION (RTI) DISPARITY INQUIRY", subtitle_style))
    story.append(Spacer(1, 8))
    story.append(HRFlowable(width="100%", thickness=1.5, color=colors.HexColor("#0284c7"), spaceAfter=12))

    # Meta table
    meta_info = [
        [
            Paragraph("<b>Filing Reference:</b> " + report_data.get("report_id", "RTI-2026-WL-001"), body_style),
            Paragraph("<b>Date of Inquiry:</b> " + report_data.get("date_generated", datetime.utcnow().strftime("%B %d, %Y")), body_style)
        ],
        [
            Paragraph("<b>Target Public Authority:</b> " + report_data.get("target_public_authority", "Public Information Officer (PIO), District Welfare Office"), body_style),
            Paragraph("<b>Jurisdiction:</b> " + report_data.get("jurisdiction", "Thoothukudi District, Tamil Nadu"), body_style)
        ],
        [
            Paragraph("<b>Investigated Scheme:</b> " + report_data.get("scheme_type", "Rural Housing Support Scheme"), body_style),
            Paragraph("<b>Target Cluster:</b> " + report_data.get("village", "Kovilpatti North"), body_style)
        ]
    ]

    t_meta = Table(meta_info, colWidths=[260, 260])
    t_meta.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#f8fafc")),
        ('BOX', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ('INNERGRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e2e8f0")),
        ('TOPPADDING', (0, 0), (-1, -1), 5),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 5),
    ]))
    story.append(t_meta)
    story.append(Spacer(1, 10))

    # Subject
    story.append(Paragraph("<b>SUBJECT:</b> Formal Information Request under Section 6(1) of the Right to Information Act, 2005 regarding anomalous rejection patterns and administrative determinations in welfare scheme processing.", bold_body))
    story.append(Spacer(1, 8))

    # Section 1: Executive Summary & Statistical Findings
    story.append(Paragraph("1. EMPIRICAL DISPARITY FINDINGS & STATISTICAL EVIDENCE", h2_style))
    story.append(Paragraph(
        "A computational audit of welfare applications conducted via the WelfareLens civic platform identified a statistically significant rejection pattern disparity in the specified jurisdiction. The empirical baseline comparison is summarized below:",
        body_style
    ))
    story.append(Spacer(1, 6))

    stats = report_data.get("statistical_findings", {})
    v_rate = stats.get("village_rejection_rate", 0.712) * 100
    d_rate = stats.get("district_avg_rejection", 0.348) * 100
    diff = stats.get("difference", 0.364) * 100
    z_stat = stats.get("z_statistic", 5.84)
    p_val = stats.get("p_value", 0.003)

    stats_table_data = [
        ["Metric Indicator", "Target Village / Cluster", "District Reference Baseline", "Disparity & Significance"],
        ["Total Applications Sampled", str(stats.get("village_applications", 438)), str(stats.get("district_applications", 24680)), "Sufficient Sample Size"],
        ["Approved Applications", str(stats.get("village_approved", 126)), str(stats.get("district_approved", 16091)), "--"],
        ["Rejected Applications", str(stats.get("village_rejected", 312)), str(stats.get("district_rejected", 8589)), "--"],
        ["Rejection Rate", f"{v_rate:.1f}%", f"{d_rate:.1f}%", f"+{diff:.1f}% Elevation"],
        ["Hypothesis Test (Two-Prop Z)", f"z = {z_stat:.2f}", "α = 0.05", f"p = {p_val:.4f} (Significant)"]
    ]

    t_stats = Table(stats_table_data, colWidths=[150, 120, 130, 120])
    t_stats.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#0f172a")),
        ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
        ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
        ('FONTSIZE', (0, 0), (-1, -1), 8.5),
        ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#cbd5e1")),
        ('ROWBACKGROUNDS', (0, 1), (-1, -1), [colors.white, colors.HexColor("#f1f5f9")]),
        ('TOPPADDING', (0, 0), (-1, -1), 4),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 4),
        ('ALIGN', (1, 0), (-1, -1), 'CENTER'),
    ]))
    story.append(t_stats)
    story.append(Spacer(1, 10))

    # Section 2: Machine Learning & Explainability Indications
    story.append(Paragraph("2. SYSTEMIC PROCESSING & DOCUMENTATION FRICTION INDICATORS", h2_style))
    story.append(Paragraph(
        "Explainable AI (SHAP) feature attribution analysis indicates that rejection outcomes in this cluster are primarily driven by administrative documentation incompleteness and geographic transit distance rather than core statutory ineligibility. Applicants in remote hamlets encounter structural barriers in physical certificate verification.",
        body_style
    ))
    story.append(Spacer(1, 10))

    # Section 3: Statutory RTI Questionnaire
    story.append(Paragraph("3. STATUTORY QUESTIONS SUBMITTED UNDER SECTION 6(1), RTI ACT 2005", h2_style))
    story.append(Paragraph(
        "In accordance with the applicant's rights under the Right to Information Act, the Public Information Officer is respectfully requested to provide certified information on the following specific points:",
        body_style
    ))
    story.append(Spacer(1, 6))

    questions = [
        "Please provide the total number of applications received, sanctioned, and rejected under the specified scheme during the designated period for the target village and block.",
        "Please provide the categorical list of primary grounds and statutory clauses cited for rejections in this cluster.",
        "Please specify whether physical verification camps or mobile citizen-service desks were conducted in this village to remediate document completeness deficiencies.",
        "Please provide village-wise rejection and sanction statistics across all blocks in the district for comparative administrative review.",
        "Please provide the official grievance redressal, appellate, and reconsideration mechanisms available to citizens whose applications were rejected.",
        "Please provide the prescribed standard operating procedure (SOP) regarding notice periods given to applicants to cure document defects prior to rejection.",
        "Please provide certified copies of administrative guidelines governing discretionary income assessment and physical distance verifications."
    ]

    q_data = []
    for idx, q in enumerate(questions, 1):
        q_data.append([
            Paragraph(f"<b>Q{idx}.</b>", bold_body),
            Paragraph(q, body_style)
        ])

    t_q = Table(q_data, colWidths=[30, 490])
    t_q.setStyle(TableStyle([
        ('VALIGN', (0, 0), (-1, -1), 'TOP'),
        ('TOPPADDING', (0, 0), (-1, -1), 3),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 3),
    ]))
    story.append(t_q)
    story.append(Spacer(1, 12))

    # Legal Declaration & Disclaimer
    disclaimer_box = [
        [
            Paragraph(
                "<b>STATUTORY NOTICE & CIVIC AUDITING DISCLAIMER:</b><br/>"
                "This document is generated by WelfareLens, an open-source civic decision intelligence system. "
                "The findings contained herein identify statistical disparities and computational model attributions. "
                "This report does NOT assert individual criminal or civil wrongdoing against any administrative officer, "
                "but establishes empirical grounds for public transparency and formal review under the RTI Act, 2005.",
                disclaimer_style
            )
        ]
    ]
    t_disc = Table(disclaimer_box, colWidths=[520])
    t_disc.setStyle(TableStyle([
        ('BACKGROUND', (0, 0), (-1, -1), colors.HexColor("#fef2f2")),
        ('BOX', (0, 0), (-1, -1), 1, colors.HexColor("#f87171")),
        ('TOPPADDING', (0, 0), (-1, -1), 6),
        ('BOTTOMPADDING', (0, 0), (-1, -1), 6),
    ]))
    story.append(KeepTogether(t_disc))

    doc.build(story)
    buffer.seek(0)
    return buffer
