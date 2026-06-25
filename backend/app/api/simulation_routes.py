from fastapi import APIRouter, HTTPException

from app.schemas.simulation_schema import SimulationRequest, SimulationResponse
from app.services.simulation_service import simulate_financial_changes


router = APIRouter(tags=["Financial Simulator"])


@router.post("/simulate", response_model=SimulationResponse)
def simulate(request: SimulationRequest):
    try:
        return simulate_financial_changes(request)
    except ValueError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    except Exception as exc:
        print(f"Financial simulation error: {exc}")
        raise HTTPException(
            status_code=500,
            detail="Failed to run the financial simulation.",
        ) from exc
