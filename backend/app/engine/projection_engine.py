import pandas as pd

def convert_months_to_time(decimal_months):

    months = int(decimal_months)

    remaining_fraction = decimal_months - months
    days = int(round(remaining_fraction * 30))

    return f"{months} months {days} days"


def goal_projection_engine(
    user_df,
    predicted_saving_rate,
    target_amount,
    months
):

    income_cols = [
        "Salary",
        "Investment_Income",
        "Other_Income"
    ]

    expense_cols = [
        "Staples",
        "Nutrition_Supplements",
        "Housing",
        "Clothing",
        "Insurance",
        "Convenience_Consumption",
        "Secondary_Goods",
        "Non_Essential_Spending",
        "Social_Cultural",
        "Taxes"
    ]

    avg_income = user_df[income_cols].sum(axis=1).mean()

    total_expenses = (
        user_df[expense_cols]
        .sum(axis=1)
        .mean()
    )

    actual_surplus = avg_income - total_expenses

    estimated_monthly_saving = (
        predicted_saving_rate
        * avg_income
    )

    behavioral_gap = (
        actual_surplus
        - estimated_monthly_saving
    )

    estimated_total_saving = (
        estimated_monthly_saving
        * months
    )

    if estimated_monthly_saving <= 0:
        months_required = float("inf")
    else:
        months_required = (
            target_amount
            / estimated_monthly_saving
        )

    time_required = convert_months_to_time(
        months_required
    )

    return {

        "Actual_Monthly_Surplus":
            round(actual_surplus, 2),

        "Estimated_Monthly_Saving":
            round(estimated_monthly_saving, 2),

        "Behavioral_Gap":
            round(behavioral_gap, 2),

        "Estimated_Total_Saving_In_Given_Time":
            round(estimated_total_saving, 2),

        "Estimated_Time_To_Reach_Goal":
            time_required
    }
    
import math

def projection_table_generator(user_df, predicted_saving_rate, deduction_plan, target_amount, months):

    income_cols = ["Salary", "Investment_Income", "Other_Income"]
    avg_income = user_df[income_cols].sum(axis=1).mean()

    # Monthly savings
    current_monthly_saving = predicted_saving_rate * avg_income

    discretionary_cut = deduction_plan.get("Discretionary_Cut", 0)
    essential_cut = deduction_plan.get("Essential_Cut", 0)

    adjusted_monthly_saving = current_monthly_saving + discretionary_cut + essential_cut

    # Prevent division by zero
    if adjusted_monthly_saving <= 0:
        return None

    # Estimate months required to reach goal
    estimated_months = math.ceil(target_amount / adjusted_monthly_saving)

    # Generate projection until goal + 1 month
    projection_months = estimated_months + 1

    projection_data = []

    for m in range(1, projection_months + 1):

        current_path = current_monthly_saving * m
        adjusted_path = adjusted_monthly_saving * m

        projection_data.append({
            "Month": m,
            "Current_Path": round(current_path, 2),
            "Adjusted_Path": round(adjusted_path, 2),
            "Goal_Reached_Current": current_path >= target_amount,
            "Goal_Reached_Adjusted": adjusted_path >= target_amount
        })

    projection_table = pd.DataFrame(projection_data)

    return projection_table

def calculate_goal_success_probability(predicted_rate, required_rate, confidence_score):

    if required_rate == 0:
        return 100

    feasibility_ratio = predicted_rate / required_rate

    feasibility_ratio = max(0, min(feasibility_ratio, 1))

    probability = feasibility_ratio * confidence_score

    probability = max(0, min(probability, 100))

    return round(probability, 2)