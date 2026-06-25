def goal_feasibility_engine(user_df, target_amount, months):

    # Step 1: Transform input
    features = transform_user_input(user_df)

    # Step 2: Predict saving rate
    predicted_saving_rate = reg_model.predict(features)[0]

    # Step 3: Calculate average income
    avg_income = (
        user_df["Salary"] +
        user_df["Investment_Income"] +
        user_df["Other_Income"]
    ).mean()

    # Step 4: Required saving rate
    required_monthly_saving = target_amount / months
    required_saving_rate = required_monthly_saving / avg_income

    # Step 5: Feasibility Classification
    ratio = predicted_saving_rate / required_saving_rate

    if predicted_saving_rate >= required_saving_rate:
        status = "Easily Achievable"
    elif ratio >= 0.8:
        status = "Achievable with Adjustment"
    elif ratio >= 0.6:
        status = "Aggressive Goal"
    else:
        status = "Unrealistic Goal"

    return {
        "Predicted_Saving_Rate": round(predicted_saving_rate, 4),
        "Required_Saving_Rate": round(required_saving_rate, 4),
        "Feasibility_Status": status
    }    