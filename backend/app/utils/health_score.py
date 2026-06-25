def calculate_financial_health(predicted_saving_rate, features):

    saving_score = min(predicted_saving_rate * 200, 50)

    lifestyle_penalty = features["Lifestyle_Index"].iloc[0] * 50

    health_score = saving_score + (50 - lifestyle_penalty)

    return round(max(min(health_score, 100), 0), 2)