from pydantic import BaseModel

class FinancialInput(BaseModel):

    Salary: float
    Existing_Savings_Usage: float
    Investment_Income: float
    Other_Income: float

    Staples: float
    Nutrition_Supplements: float
    Housing: float
    Clothing: float
    Insurance: float

    Convenience_Consumption: float
    Secondary_Goods: float
    Non_Essential_Spending: float
    Social_Cultural: float

    Taxes: float
    Monthly_Savings_Goal: float

    target_amount: float
    months: int