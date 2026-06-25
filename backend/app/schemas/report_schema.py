from pydantic import BaseModel

from app.schemas.request_schema import FinancialInput
from app.schemas.response_schema import AdvisoryResponse


class ReportRequest(BaseModel):
    """Request model for generating a report from existing analysis results."""
    analysis_result: AdvisoryResponse
    input_data: FinancialInput