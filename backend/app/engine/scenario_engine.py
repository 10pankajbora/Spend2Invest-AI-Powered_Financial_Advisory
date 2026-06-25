def saving_scenario_engine(user_df,
                           predicted_saving_rate,
                           deduction_plan,
                           target_amount,
                           months):

    income_cols = ["Salary", "Investment_Income", "Other_Income"]
    avg_income = user_df[income_cols].sum(axis=1).mean()

    # Current scenario
    current_monthly_saving = predicted_saving_rate * avg_income
    current_total_saving = current_monthly_saving * months

    # Required
    required_monthly_saving = target_amount / months
    required_total_saving = target_amount

    return {
        "Current_Path": {
            "Monthly_Saving": round(current_monthly_saving, 2),
            "Total_Saving": round(current_total_saving, 2)
        },
        "Required_Path": {
            "Monthly_Saving": round(required_monthly_saving, 2),
            "Total_Saving": round(required_total_saving, 2)
        }
    }