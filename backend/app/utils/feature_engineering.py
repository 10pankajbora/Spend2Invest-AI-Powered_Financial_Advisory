def transform_user_input(user_df):

    df = user_df.copy()

    df["Total_Income"] = (
        df["Salary"] +
        df["Investment_Income"] +
        df["Other_Income"]
    )

    df["Essential"] = (
        df["Staples"] +
        df["Nutrition_Supplements"] +
        df["Housing"] +
        df["Clothing"] +
        df["Insurance"]
    )

    df["Discretionary"] = (
        df["Convenience_Consumption"] +
        df["Secondary_Goods"] +
        df["Non_Essential_Spending"] +
        df["Social_Cultural"]
    )

    df["Lifestyle_Index"] = df["Discretionary"] / df["Total_Income"]
    df["Needs_Ratio"] = df["Essential"] / df["Total_Income"]
    df["Investment_Ratio"] = df["Investment_Income"] / df["Total_Income"]
    df["Tax_Ratio"] = df["Taxes"] / df["Total_Income"]

    return df[
        [
            "Lifestyle_Index",
            "Needs_Ratio",
            "Investment_Ratio",
            "Tax_Ratio"
        ]
    ]