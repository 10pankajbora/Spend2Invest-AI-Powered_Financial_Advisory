import numpy as np

def calculate_confidence_score(user_df,
                               predicted_saving_rate,
                               required_saving_rate,
                               cv_r2_score=0.87):
    """
    Calculates prediction confidence score (0–100)
    """

    # -----------------------------
    # 1️⃣ Model Reliability
    # -----------------------------
    model_confidence = cv_r2_score  # already between 0-1

    # -----------------------------
    # 2️⃣ Behavioral Stability
    # -----------------------------
    income = (
        user_df["Salary"] +
        user_df["Investment_Income"] +
        user_df["Other_Income"]
    )

    discretionary = (
        user_df["Convenience_Consumption"] +
        user_df["Secondary_Goods"] +
        user_df["Non_Essential_Spending"] +
        user_df["Social_Cultural"]
    )

    if len(user_df) > 1:
        income_volatility = income.std() / (income.mean() + 1e-6)
        discretionary_volatility = discretionary.std() / (discretionary.mean() + 1e-6)

        volatility_ratio = (income_volatility + discretionary_volatility) / 2
    else:
        volatility_ratio = 0.2  # Assume moderate uncertainty for 1 month

    stability_score = 1 - min(volatility_ratio, 1)

    # -----------------------------
    # 3️⃣ Goal Certainty
    # -----------------------------
    gap_ratio = abs(predicted_saving_rate - required_saving_rate)
    certainty_score = np.exp(-3 * gap_ratio)

    # -----------------------------
    # Final Score
    # -----------------------------
    confidence_score = (
        model_confidence * 0.40 +
        stability_score * 0.30 +
        certainty_score * 0.30
    ) * 100

    return round(confidence_score, 2)