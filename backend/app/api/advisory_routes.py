from fastapi import APIRouter
from fastapi.responses import FileResponse
from app.schemas.request_schema import FinancialInput
from app.services.advisory_service import run_financial_advisory
from app.services.report_service import generate_report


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
def generate_report_api(data: FinancialInput):
    try:
        result = run_financial_advisory(data.dict())

        pdf_path = generate_report(
            result,
            "Spend2Invest_Report.pdf",
            input_data=data.dict()
        )

        return FileResponse(
            pdf_path,
            media_type="application/pdf",
            filename="Spend2Invest_Report.pdf"
        )
    except Exception as e:
        print(f"Report generation error: {str(e)}")
        return {"error": f"Failed to generate report: {str(e)}"}
    
