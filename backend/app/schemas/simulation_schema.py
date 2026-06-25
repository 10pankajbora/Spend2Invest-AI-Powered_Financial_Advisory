from pydantic import BaseModel, Field


class SimulationRequest(BaseModel):
    Salary: float = Field(ge=0)
    Investment_Income: float = Field(ge=0)
    Other_Income: float = Field(ge=0)

    Housing: float = Field(ge=0)
    Staples: float = Field(ge=0)
    Nutrition_Supplements: float = Field(ge=0)
    Clothing: float = Field(ge=0)
    Convenience_Consumption: float = Field(ge=0)
    Secondary_Goods: float = Field(ge=0)
    Non_Essential_Spending: float = Field(ge=0)
    Social_Cultural: float = Field(ge=0)
    Existing_Savings_Usage: float = Field(ge=0)
    Taxes: float = Field(ge=0)
    Insurance: float = Field(ge=0)

    target_amount: float = Field(gt=0)
    months: int = Field(gt=0)

    salary_change: float = Field(default=10, ge=-100, le=1000)
    housing_change: float = Field(default=-10, ge=-100, le=1000)
    investment_change: float = Field(default=10, ge=-100, le=1000)
    non_essential_change: float = Field(default=-20, ge=-100, le=1000)


class SimulationMetrics(BaseModel):
    health_score: float
    success_probability: float
    time_to_goal: str
    monthly_saving: float


class SimulationResponse(BaseModel):
    before: SimulationMetrics
    after: SimulationMetrics
    improvement_score: float
    delta: dict
    impact_level: str
    insight: str
    goal_gap_before: float
    goal_gap_after: float
    