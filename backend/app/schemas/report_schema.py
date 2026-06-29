from typing import Any, List, Optional

from pydantic import BaseModel

from app.schemas.request_schema import FinancialInput


class ChatTranscriptEntry(BaseModel):
    prompt: str
    response: str


class ReportRequest(BaseModel):
    """Request model for generating a report from an already-generated dashboard snapshot."""
    analysis_result: dict[str, Any]
    input_data: FinancialInput
    chat_history: Optional[List[ChatTranscriptEntry]] = None