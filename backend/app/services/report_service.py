import html
import os
import re
import tempfile

from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import mm
from reportlab.platypus import (
    PageBreak,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)


INCOME_FIELDS = [
    ("Salary", "Salary"),
    ("Investment Income", "Investment_Income"),
    ("Other Income", "Other_Income"),
]

EXPENSE_FIELDS = [
    ("Housing", "Housing"),
    ("Staples", "Staples"),
    ("Nutrition Supplements", "Nutrition_Supplements"),
    ("Clothing", "Clothing"),
    ("Insurance", "Insurance"),
    ("Convenience Consumption", "Convenience_Consumption"),
    ("Secondary Goods", "Secondary_Goods"),
    ("Non-Essential Spending", "Non_Essential_Spending"),
    ("Social Cultural", "Social_Cultural"),
    ("Taxes", "Taxes"),
]


def escape_special_characters(text: str) -> str:
    """Escape text that will be rendered by a ReportLab Paragraph."""
    return html.escape(str(text or ""), quote=True)


def format_number(value) -> str:
    """Format a numeric report value without attaching a currency indicator."""
    try:
        number = float(value)
    except (TypeError, ValueError):
        return "N/A"

    if number.is_integer():
        return f"{int(number):,}"
    return f"{number:,.2f}"


def build_breakdown_table(fields, data, total_label, styles):
    rows = [["Category", "Monthly Amount", "% of Total"]]
    values = [float(data.get(key, 0) or 0) for _, key in fields]
    total = sum(values)

    for (label, _), value in zip(fields, values):
        percentage = (value / total * 100) if total else 0
        rows.append([
            Paragraph(escape_special_characters(label), styles["BodyText"]),
            format_number(value),
            f"{percentage:.1f}%",
        ])

    rows.append([Paragraph(f"<b>{escape_special_characters(total_label)}</b>", styles["BodyText"]),
                 format_number(total), "100.0%" if total else "0.0%"])

    table = Table(rows, colWidths=[90 * mm, 48 * mm, 32 * mm], repeatRows=1)
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#2563EB")),
        ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
        ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
        ("BACKGROUND", (0, -1), (-1, -1), colors.HexColor("#EFF6FF")),
        ("FONTNAME", (0, -1), (-1, -1), "Helvetica-Bold"),
        ("ALIGN", (1, 1), (-1, -1), "RIGHT"),
        ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
        ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#CBD5E1")),
        ("ROWBACKGROUNDS", (0, 1), (-1, -2), [colors.white, colors.HexColor("#F8FAFC")]),
        ("TOPPADDING", (0, 0), (-1, -1), 7),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 7),
    ]))
    return table, total


def add_ai_recommendations(content, advice, styles):
    """Render the model's markdown-like sections as native PDF headings."""
    if isinstance(advice, dict):
        sections = [
            ("Summary", advice.get("summary")),
            ("Spending Advice", advice.get("spending_advice")),
            ("Savings Advice", advice.get("savings_advice")),
            ("Risk Assessment", advice.get("risk_assessment")),
            ("Investment Suggestion", advice.get("investment_suggestion")),
            ("Priority", advice.get("priority")),
            ("Overall Rating", advice.get("overall_rating")),
            ("Confidence", advice.get("confidence")),
        ]

        for title, value in sections:
            if value in (None, "", []):
                continue

            content.append(Paragraph(escape_special_characters(title), styles["Heading2"]))

            if isinstance(value, list):
                for item in value:
                    if item in (None, ""):
                        continue
                    content.append(Paragraph(f"- {escape_special_characters(item)}", styles["BodyText"]))
            else:
                content.append(Paragraph(escape_special_characters(value), styles["BodyText"]))

            content.append(Spacer(1, 8))

        return

    section_pattern = re.compile(r"\*\*([^*]+?):\*\*")
    matches = list(section_pattern.finditer(advice or ""))

    if not matches:
        content.append(Paragraph(
            escape_special_characters(advice or "No recommendations available"),
            styles["BodyText"],
        ))
        return

    for index, match in enumerate(matches):
        start = match.end()
        end = matches[index + 1].start() if index + 1 < len(matches) else len(advice)
        title = match.group(1).strip()
        body = advice[start:end].strip()
        # Ollama sometimes appends this metadata despite the requested format.
        body = re.sub(r"\s*Word Count:\s*\d+\s*$", "", body, flags=re.IGNORECASE)

        content.append(Paragraph(escape_special_characters(title), styles["Heading2"]))
        content.append(Paragraph(escape_special_characters(body), styles["BodyText"]))
        content.append(Spacer(1, 8))


def build_key_value_table(rows, styles, col_widths=None):
    table_rows = [[Paragraph(escape_special_characters(label), styles["BodyText"]), escape_special_characters(value)] for label, value in rows]
    table = Table(table_rows, colWidths=col_widths or [80 * mm, 90 * mm])
    table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EFF6FF")),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    return table


def add_page_number(canvas, doc):
    canvas.saveState()
    canvas.setFont("Helvetica", 8)
    canvas.setFillColor(colors.HexColor("#64748B"))
    canvas.drawCentredString(A4[0] / 2, 12 * mm, f"Spend2Invest | Page {doc.page}")
    canvas.restoreState()


def generate_report(result, filename, input_data=None, chat_history=None):
    input_data = input_data or {}
    chat_history = chat_history or []
    pdf_path = os.path.join(tempfile.gettempdir(), filename)

    doc = SimpleDocTemplate(
        pdf_path,
        pagesize=A4,
        rightMargin=20 * mm,
        leftMargin=20 * mm,
        topMargin=18 * mm,
        bottomMargin=20 * mm,
        title="Spend2Invest Financial Report",
    )

    styles = getSampleStyleSheet()
    styles.add(ParagraphStyle(
        name="ReportSubtitle",
        parent=styles["Normal"],
        alignment=TA_CENTER,
        textColor=colors.HexColor("#64748B"),
        spaceAfter=16,
    ))
    styles["Title"].textColor = colors.HexColor("#1D4ED8")
    styles["Heading1"].textColor = colors.HexColor("#0F172A")
    styles["Heading1"].spaceAfter = 12
    styles["Heading2"].textColor = colors.HexColor("#2563EB")
    styles["Heading2"].spaceBefore = 8
    styles["BodyText"].leading = 16

    content = [
        Paragraph("Spend2Invest Financial Report", styles["Title"]),
        Paragraph("Personalized financial overview and goal analysis", styles["ReportSubtitle"]),
    ]

    summary_rows = [
        ["Persona", escape_special_characters(result.get("Persona", "N/A"))],
        ["Financial Health Score", format_number(result.get("Financial_Health_Score"))],
        ["Confidence Score", format_number(result.get("Confidence_Score"))],
        ["Goal Success Probability", f"{format_number(result.get('Goal_Success_Probability'))}%"],
    ]
    summary_table = Table(summary_rows, colWidths=[80 * mm, 90 * mm])
    summary_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EFF6FF")),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    content.extend([summary_table, Spacer(1, 18)])

    content.append(Paragraph("Dashboard Input Snapshot", styles["Heading1"]))
    snapshot_rows = [
        ("Salary", input_data.get("Salary", 0)),
        ("Investment Income", input_data.get("Investment_Income", 0)),
        ("Other Income", input_data.get("Other_Income", 0)),
        ("Housing", input_data.get("Housing", 0)),
        ("Staples", input_data.get("Staples", 0)),
        ("Nutrition Supplements", input_data.get("Nutrition_Supplements", 0)),
        ("Clothing", input_data.get("Clothing", 0)),
        ("Insurance", input_data.get("Insurance", 0)),
        ("Convenience Consumption", input_data.get("Convenience_Consumption", 0)),
        ("Secondary Goods", input_data.get("Secondary_Goods", 0)),
        ("Non-Essential Spending", input_data.get("Non_Essential_Spending", 0)),
        ("Social Cultural", input_data.get("Social_Cultural", 0)),
        ("Taxes", input_data.get("Taxes", 0)),
        ("Existing Savings Usage", input_data.get("Existing_Savings_Usage", 0)),
        ("Monthly Savings Goal", input_data.get("Monthly_Savings_Goal", 0)),
        ("Target Amount", input_data.get("target_amount", 0)),
        ("Goal Timeline (months)", input_data.get("months", 0)),
    ]
    content.extend([build_key_value_table(snapshot_rows, styles), Spacer(1, 18)])

    content.append(Paragraph("Income Breakdown", styles["Heading1"]))
    income_table, total_income = build_breakdown_table(
        INCOME_FIELDS, input_data, "Total Monthly Income", styles
    )
    content.extend([income_table, Spacer(1, 18)])

    content.append(Paragraph("Expense Breakdown", styles["Heading1"]))
    expense_table, total_expenses = build_breakdown_table(
        EXPENSE_FIELDS, input_data, "Total Monthly Expenses", styles
    )
    content.extend([expense_table, Spacer(1, 8)])
    content.append(Paragraph(
        f"Monthly balance after listed expenses: <b>{format_number(total_income - total_expenses)}</b>",
        styles["BodyText"],
    ))

    content.append(PageBreak())
    content.append(Paragraph("Goal Analysis", styles["Heading1"]))
    goal = result.get("Goal") or {}
    projection = result.get("Goal_Projection") or {}
    deduction = result.get("Deduction_Plan") or {}
    goal_rows = [
        ["Target Amount", format_number(goal.get("Target_Amount"))],
        ["Timeline", f"{format_number(goal.get('Months'))} months"],
        ["Feasibility Status", escape_special_characters(goal.get("Feasibility_Status", "N/A"))],
        ["Success Probability", f"{format_number(result.get('Goal_Success_Probability'))}%"],
        ["Required Saving Rate", f"{float(goal.get('Required_Saving_Rate', 0) or 0) * 100:.2f}%"],
        ["Estimated Monthly Saving", format_number(projection.get("Estimated_Monthly_Saving"))],
        ["Estimated Total Saving", format_number(projection.get("Estimated_Total_Saving_In_Given_Time"))],
        ["Estimated Time to Goal", escape_special_characters(projection.get("Estimated_Time_To_Reach_Goal", "N/A"))],
    ]
    goal_table = Table(goal_rows, colWidths=[75 * mm, 95 * mm])
    goal_table.setStyle(TableStyle([
        ("BACKGROUND", (0, 0), (0, -1), colors.HexColor("#EFF6FF")),
        ("FONTNAME", (0, 0), (0, -1), "Helvetica-Bold"),
        ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#CBD5E1")),
        ("VALIGN", (0, 0), (-1, -1), "TOP"),
        ("TOPPADDING", (0, 0), (-1, -1), 8),
        ("BOTTOMPADDING", (0, 0), (-1, -1), 8),
    ]))
    content.extend([goal_table, Spacer(1, 14)])
    content.append(Paragraph("Deduction Plan", styles["Heading2"]))
    content.append(Paragraph(
        escape_special_characters(deduction.get("Message", "No deduction plan is available for this goal.")),
        styles["BodyText"],
    ))

    net_worth = result.get("Net_Worth_Forecast") or {}
    content.append(Spacer(1, 12))
    content.append(Paragraph("Net Worth Forecast", styles["Heading1"]))
    net_worth_rows = [
        ("1 Year", net_worth.get("1_year", 0)),
        ("3 Years", net_worth.get("3_year", 0)),
        ("5 Years", net_worth.get("5_year", 0)),
    ]
    content.extend([build_key_value_table(net_worth_rows, styles), Spacer(1, 18)])

    content.append(PageBreak())
    content.append(Paragraph("AI Recommendations", styles["Heading1"]))
    add_ai_recommendations(content, result.get("AI_Advice", ""), styles)

    if chat_history:
        content.append(PageBreak())
        content.append(Paragraph("AI Chat Transcript", styles["Heading1"]))
        for index, entry in enumerate(chat_history, start=1):
            prompt = entry.get("prompt", "")
            response = entry.get("response", "")

            content.append(Paragraph(f"Conversation {index}", styles["Heading2"]))
            content.append(Paragraph("Prompt", styles["Heading2"]))
            content.append(Paragraph(escape_special_characters(prompt), styles["BodyText"]))
            content.append(Spacer(1, 6))
            content.append(Paragraph("Response", styles["Heading2"]))
            content.append(Paragraph(escape_special_characters(response), styles["BodyText"]))
            content.append(Spacer(1, 12))

    doc.build(content, onFirstPage=add_page_number, onLaterPages=add_page_number)
    print(f"PDF generated successfully at: {pdf_path}")
    return pdf_path
