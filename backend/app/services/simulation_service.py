import pandas as pd

from app.engine.master_engine import master_financial_advisory_engine
from app.models.model_loader import clf_model, label_encoder, reg_model
from app.schemas.simulation_schema import SimulationRequest


CHANGE_FIELDS = {
    "Salary": "salary_change",
    "Housing": "housing_change",
    "Investment_Income": "investment_change",
    "Non_Essential_Spending": "non_essential_change",
}

def generate_simulation_insight(before, after):

    saving_gain = (
        after["monthly_saving"]
        - before["monthly_saving"]
    )

    months_before = before["time_to_goal"]
    months_after = after["time_to_goal"]

    return (
        f"Your monthly savings increased by "
        f"₹{saving_gain:,.0f}. "
        f"Goal timeline improved from "
        f"{months_before} to {months_after}. "
        f"This scenario positively impacts "
        f"your financial health."
    )


def apply_percentage_changes(data: dict) -> dict:
    adjusted = data.copy()
    for field, change_field in CHANGE_FIELDS.items():
        adjusted[field] = data[field] * (1 + data[change_field] / 100)
    return adjusted


def run_pipeline(data: dict) -> dict:
    total_income = data["Salary"] + data["Investment_Income"] + data["Other_Income"]
    if total_income <= 0:
        raise ValueError("Total income must be greater than zero after applying changes.")

    return master_financial_advisory_engine(
        user_df=pd.DataFrame([data]),
        target_amount=data["target_amount"],
        months=data["months"],
        clf_model=clf_model,
        reg_model=reg_model,
        label_encoder=label_encoder,
    )


def extract_metrics(result: dict) -> dict:
    projection = result.get("Goal_Projection") or {}
    return {
        "health_score": round(float(result["Financial_Health_Score"]), 2),
        "success_probability": round(float(result["Goal_Success_Probability"]), 2),
        "time_to_goal": str(projection.get("Estimated_Time_To_Reach_Goal", "N/A")),
        "monthly_saving": round(float(projection.get("Estimated_Monthly_Saving", 0)), 2),
    }


def simulate_financial_changes(request: SimulationRequest) -> dict:

    original_data = request.model_dump()
    adjusted_data = apply_percentage_changes(original_data)

    before = extract_metrics(run_pipeline(original_data))
    after = extract_metrics(run_pipeline(adjusted_data))

    goal_gap_before = max(
        0,
        original_data["target_amount"]
        - (before["monthly_saving"] * original_data["months"])
    )

    goal_gap_after = max(
        0,
        original_data["target_amount"]
        - (after["monthly_saving"] * original_data["months"])
    )

    # ----------------------------------
    # DELTAS
    # ----------------------------------

    health_delta = round(
        after["health_score"] - before["health_score"],
        2
    )

    success_delta = round(
        after["success_probability"]
        - before["success_probability"],
        2
    )

    saving_delta = round(
        after["monthly_saving"]
        - before["monthly_saving"],
        2
    )

    # ----------------------------------
    # IMPROVEMENT SCORE
    # Focus mostly on actual money improvement
    # ----------------------------------

    saving_improvement_pct = (
        (saving_delta / before["monthly_saving"]) * 100
        if before["monthly_saving"] > 0
        else 0
    )

    improvement_score = round(
        health_delta +
        saving_improvement_pct,
        2
    )

    # ----------------------------------
    # IMPACT LEVEL
    # ----------------------------------

    if saving_delta >= 10000:
        impact_level = "High"

    elif saving_delta >= 3000:
        impact_level = "Moderate"

    else:
        impact_level = "Low"

    # ----------------------------------
    # INSIGHT
    # ----------------------------------

    if saving_delta > 0:

        insight = (
            f"Your monthly savings increased by ₹{saving_delta:,.0f}. "
            f"Goal timeline improved from "
            f"{before['time_to_goal']} to "
            f"{after['time_to_goal']}. "
            f"This scenario positively impacts "
            f"your financial health."
        )

    elif saving_delta < 0:

        insight = (
            f"Your monthly savings decreased by ₹{abs(saving_delta):,.0f}. "
            f"This scenario negatively impacts "
            f"your financial position."
        )

    else:

        insight = (
            "This scenario has minimal impact "
            "on your financial outlook."
        )

    return {

        "before": before,

        "after": after,

        "delta": {

            "health_score": health_delta,

            "success_probability": success_delta,

            "monthly_saving": saving_delta,

        },

        "goal_gap_before": round(goal_gap_before, 2),

        "goal_gap_after": round(goal_gap_after, 2),

        "impact_level": impact_level,

        "improvement_score": improvement_score,

        "insight": insight,

    }