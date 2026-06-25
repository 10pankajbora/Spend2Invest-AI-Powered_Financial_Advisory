import pandas as pd
import numpy as np
from app.utils.feature_engineering import transform_user_input

# -----------------------------
# Constants
# -----------------------------

DISCRETIONARY_SPENDING_COLS = [
    "Convenience_Consumption",
    "Secondary_Goods",
    "Non_Essential_Spending",
    "Social_Cultural",
]

ESSENTIAL_SPENDING_COLS = [
    "Staples",
    "Nutrition_Supplements",
    "Housing",
    "Clothing",
]

INCOME_COLS = ["Salary", "Investment_Income", "Other_Income"]

MAX_DISCRETIONARY_CUT_RATIO = 0.50
MAX_ESSENTIAL_CUT_RATIO = 0.10


# -----------------------------
# Deduction Optimizer Function
# -----------------------------

def deduction_optimizer(user_df: pd.DataFrame,
                        target_amount: float,
                        months: int,
                        model) -> dict:
    """
    Generates a structured deduction plan to help user achieve a savings goal.

    Args:
        user_df: User financial dataframe (1 or multiple rows)
        target_amount: Total savings goal
        months: Timeline in months
        model: Trained regression model

    Returns:
        Dictionary containing deduction plan
    """

    # -----------------------------
    # 1️⃣ Input Validation
    # -----------------------------

    if not isinstance(user_df, pd.DataFrame):
        raise TypeError("user_df must be a pandas DataFrame.")

    if user_df.empty:
        raise ValueError("Input DataFrame cannot be empty.")

    if not isinstance(target_amount, (int, float)) or target_amount <= 0:
        raise ValueError("Target amount must be a positive number.")

    if not isinstance(months, int) or months <= 0:
        raise ValueError("Months must be a positive integer.")

    # Required columns as LIST (not set)
    required_columns = INCOME_COLS + DISCRETIONARY_SPENDING_COLS + ESSENTIAL_SPENDING_COLS

    missing_cols = set(required_columns) - set(user_df.columns)

    if missing_cols:
        raise ValueError(f"Missing required columns: {missing_cols}")

    # -----------------------------
    # 2️⃣ Numeric Validation
    # -----------------------------

    user_df = user_df.copy()

    for col in required_columns:
        user_df[col] = pd.to_numeric(user_df[col], errors="coerce")

    if user_df[required_columns].isnull().any().any():
        raise ValueError("Input data contains invalid or non-numeric values.")

    # -----------------------------
    # 3️⃣ Feature Transformation
    # -----------------------------

    try:
        features = transform_user_input(user_df)
    except Exception as e:
        raise RuntimeError(f"Feature transformation failed: {e}")

    # -----------------------------
    # 4️⃣ Model Prediction
    # -----------------------------

    try:
        predicted_saving_rate = float(model.predict(features).mean())
    except Exception as e:
        raise RuntimeError(f"Model prediction failed: {e}")

    # -----------------------------
    # 5️⃣ Income & Goal Calculations
    # -----------------------------

    avg_income = user_df[INCOME_COLS].sum(axis=1).mean()

    if avg_income <= 0:
        return {
            "Status": "Goal Unrealistic",
            "Message": "Savings plan cannot be generated due to zero or negative income."
        }

    required_monthly_saving = target_amount / months
    required_saving_rate = required_monthly_saving / avg_income

    if required_saving_rate > 1:
        return {
            "Status": "Goal Unrealistic",
            "Message": "Required saving rate exceeds 100% of income. Increase timeline or reduce goal."
        }

    # -----------------------------
    # 6️⃣ Feasibility Check
    # -----------------------------

    if predicted_saving_rate >= required_saving_rate:
        return {
            "Status": "No Deduction Needed",
            "Predicted_Saving_Rate": round(predicted_saving_rate, 4),
            "Required_Saving_Rate": round(required_saving_rate, 4),
            "Message": "Your goal is achievable with current spending behavior."
        }

    # -----------------------------
    # 7️⃣ Gap Analysis
    # -----------------------------

    gap_rate = required_saving_rate - predicted_saving_rate
    gap_amount = gap_rate * avg_income

    avg_discretionary = user_df[DISCRETIONARY_SPENDING_COLS].sum(axis=1).mean()
    avg_essential = user_df[ESSENTIAL_SPENDING_COLS].sum(axis=1).mean()

    max_discretionary_cut = avg_discretionary * MAX_DISCRETIONARY_CUT_RATIO
    max_essential_cut = avg_essential * MAX_ESSENTIAL_CUT_RATIO

    deduction_plan = {
        "Predicted_Saving_Rate": round(predicted_saving_rate, 4),
        "Required_Saving_Rate": round(required_saving_rate, 4),
        "Monthly_Gap_Amount": round(gap_amount, 2),
    }

    # -----------------------------
    # 8️⃣ Deduction Strategy
    # -----------------------------

    if gap_amount <= max_discretionary_cut:
        deduction_plan.update({
            "Discretionary_Cut": round(gap_amount, 2),
            "Essential_Cut": 0,
            "Status": "Adjust Discretionary Spending",
            "Message": f"Reduce discretionary spending by {gap_amount:.2f} per month."
        })

    elif gap_amount <= (max_discretionary_cut + max_essential_cut):
        remaining_gap = gap_amount - max_discretionary_cut
        deduction_plan.update({
            "Discretionary_Cut": round(max_discretionary_cut, 2),
            "Essential_Cut": round(remaining_gap, 2),
            "Status": "Strong Adjustment Required",
            "Message": (
                f"Reduce discretionary spending by {max_discretionary_cut:.2f} "
                f"and essential spending by {remaining_gap:.2f} per month."
            )
        })

    else:
        uncovered_gap = gap_amount - (max_discretionary_cut + max_essential_cut)
        deduction_plan.update({
            "Discretionary_Cut": round(max_discretionary_cut, 2),
            "Essential_Cut": round(max_essential_cut, 2),
            "Remaining_Uncovered_Gap": round(uncovered_gap, 2),
            "Status": "Goal May Be Unrealistic",
            "Message": (
                f"Even after maximum safe cuts, {uncovered_gap:.2f} per month remains uncovered. "
                "Consider extending timeline or increasing income."
            )
        })

    return deduction_plan