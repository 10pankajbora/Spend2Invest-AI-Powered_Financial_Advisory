import pandas as pd

from app.utils.feature_engineering import transform_user_input
from app.utils.health_score import calculate_financial_health
from app.utils.confidence_score import calculate_confidence_score

from app.engine.deduction_engine import deduction_optimizer
from app.engine.feasibility_engine import goal_feasibility_engine
from app.engine.projection_engine import goal_projection_engine, projection_table_generator, calculate_goal_success_probability
from app.engine.scenario_engine import saving_scenario_engine
from app.services.networth_service import networth_forecast_engine


def master_financial_advisory_engine(user_df,
                                     target_amount,
                                     months,
                                     clf_model,
                                     reg_model,
                                     label_encoder):
    """
    Complete financial advisory engine.
    Combines classification, regression, health score,
    feasibility analysis, and deduction planning.
    """

    # -----------------------------
    # 1️⃣ Transform Input
    # -----------------------------
    features = transform_user_input(user_df)

    # -----------------------------
    # 2️⃣ Persona Prediction
    # -----------------------------
    persona_encoded = clf_model.predict(features)
    persona_label = label_encoder.inverse_transform(persona_encoded)[0]

    # -----------------------------
    # 3️⃣ Saving Rate Prediction
    # -----------------------------
    predicted_saving_rate = float(reg_model.predict(features)[0])

    # -----------------------------
    # 4️⃣ Financial Health Score
    # -----------------------------
    health_score = calculate_financial_health(
        predicted_saving_rate,
        features
    )

    # -----------------------------
    # 5️⃣ Goal Feasibility
    # -----------------------------
    income_cols = ["Salary", "Investment_Income", "Other_Income"]
    avg_income = user_df[income_cols].sum(axis=1).mean()

    required_monthly_saving = target_amount / months
    required_saving_rate = required_monthly_saving / avg_income

    feasibility_ratio = predicted_saving_rate / required_saving_rate

    if predicted_saving_rate >= required_saving_rate:
        feasibility_status = "Easily Achievable"
    elif feasibility_ratio >= 0.8:
        feasibility_status = "Achievable with Adjustment"
    elif feasibility_ratio >= 0.6:
        feasibility_status = "Aggressive Goal"
    else:
        feasibility_status = "Unrealistic Goal"

    # -----------------------------
    # 6️⃣ Deduction Plan
    # -----------------------------
    deduction_plan = None

    if feasibility_status != "Unrealistic Goal":
        deduction_plan = deduction_optimizer(
            user_df=user_df,
            target_amount=target_amount,
            months=months,
            model=reg_model
        )
    
    # -----------------------------
    # 6️⃣.1 Confidence Score
    # -----------------------------
    confidence_score = calculate_confidence_score(
        user_df=user_df,
        predicted_saving_rate=predicted_saving_rate,
        required_saving_rate=required_saving_rate,
        cv_r2_score=0.87  # your CV R2
    )
    
    # -----------------------------
    # 6️⃣.2 Goal Projection
    # -----------------------------
    goal_projection = goal_projection_engine(
        user_df=user_df,
        predicted_saving_rate=predicted_saving_rate,
        target_amount=target_amount,
        months=months
    )
    
    # -----------------------------
    # 6️⃣.3 Saving Scenarios
    # -----------------------------
    saving_scenarios = saving_scenario_engine(
        user_df=user_df,
        predicted_saving_rate=predicted_saving_rate,
        deduction_plan=deduction_plan,
        target_amount=target_amount,
        months=months
    )
    
    # -----------------------------
    # 6️⃣.4 Projection Table
    # -----------------------------
    
    projection_table = None

    if feasibility_status != "Unrealistic Goal":
        
        projection_table = projection_table_generator(
            user_df=user_df,
            predicted_saving_rate=predicted_saving_rate,
            deduction_plan=deduction_plan,
            target_amount=target_amount,
            months=months
        ).to_dict(orient="records")

    # -----------------------------
    # 7️⃣ Goal Success Probability
    # -----------------------------
    goal_success_probability = calculate_goal_success_probability(
        predicted_saving_rate,
        required_saving_rate,
        confidence_score
    )
    
    estimated_monthly_saving = goal_projection["Estimated_Monthly_Saving"]

    networth_forecast_data = networth_forecast_engine(
        current_saving= estimated_monthly_saving,
        saving_rate= predicted_saving_rate
    )
    
    # -----------------------------
    # 8️⃣ Final Structured Output
    # -----------------------------
    advisory_output = {
    "Persona": persona_label,
    "Predicted_Saving_Rate": round(predicted_saving_rate, 4),
    "Financial_Health_Score": health_score,
    "Confidence_Score": confidence_score,
    "Goal_Success_Probability": goal_success_probability,
    "Goal_Projection": goal_projection,
    "Saving_Scenarios": saving_scenarios,
    "Goal": {
        "Target_Amount": target_amount,
        "Months": months,
        "Required_Saving_Rate": round(required_saving_rate, 4),
        "Feasibility_Status": feasibility_status
    },
    "Deduction_Plan": deduction_plan,
    "Net_Worth_Forecast": networth_forecast_data,
    "Saving_Projection_Table": projection_table if projection_table else None
    }

    return advisory_output