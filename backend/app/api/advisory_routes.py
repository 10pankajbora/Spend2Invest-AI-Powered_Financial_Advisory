from fastapi import APIRouter, HTTPException
from fastapi.responses import FileResponse
from app.schemas.request_schema import FinancialInput
from app.schemas.report_schema import ReportRequest
from app.services.report_service import generate_report
from app.services.advisory_service import run_financial_advisory


router = APIRouter()

@router.post("/financial-advisory")
def financial_advisory(data: FinancialInput):

    try:
        result = run_financial_advisory(data.dict())
        return result

    except Exception as e:
        print("ERROR:", str(e))
        return {"error": str(e)}
    
    
@router.post("/generate-report")
def generate_report_api(data: ReportRequest):
    try:
        pdf_path = generate_report(
            data.analysis_result,
            "Spend2Invest_Report.pdf",
            input_data=data.input_data.dict(),
            chat_history=[entry.dict() for entry in data.chat_history] if data.chat_history else None,
        )

        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename="Spend2Invest_Report.pdf"
        )
    except Exception as e:
        print(f"Report generation error: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Failed to generate report: {str(e)}")
    
