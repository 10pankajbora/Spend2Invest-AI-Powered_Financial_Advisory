def networth_forecast_engine(
    current_saving,
    saving_rate,
    yearly_return=0.12
):

    forecasts = {}

    years = [1, 3, 5]

    for year in years:

        future_value = 0

        monthly_investment = current_saving

        months = year * 12

        monthly_return = yearly_return / 12

        for _ in range(months):

            future_value = (
                future_value * (1 + monthly_return)
                + monthly_investment
            )

        forecasts[f"{year}_year"] = round(
            future_value,
            2
        )

    return forecasts