from pydantic import BaseModel
from typing import List, Optional

class Projection(BaseModel):

    Month: int
    Current_Path: float
    Adjusted_Path: float


class AdvisoryResponse(BaseModel):

    Persona: str
    Predicted_Saving_Rate: float
    Financial_Health_Score: float
    Confidence_Score: float
    Goal_Success_Probability: float

    Goal: dict
    Deduction_Plan: Optional[dict]

    Saving_Projection_Table: Optional[List[Projection]]