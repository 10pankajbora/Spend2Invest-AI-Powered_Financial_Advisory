from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Dict, Any
from app.services.chat_service import financial_chat

router = APIRouter()

class ChatRequest(BaseModel):
    question: str = Field(min_length=1)
    financial_context: Dict[str, Any]

@router.post("/chat")
def chat_with_ai(request: ChatRequest):
    """
    Answer a financial question using the supplied financial context.
    """
    try:
        answer = financial_chat(
            question=request.question.strip(),
            context=request.financial_context,
        )
        return {"response": answer}
    except Exception as e:
        print(f"Financial chat error: {e}")
        raise HTTPException(status_code=500, detail="Failed to generate AI response. Please try again.")
