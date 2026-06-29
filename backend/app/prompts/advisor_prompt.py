import json

def build_financial_advisor_prompt(financial_data: dict) -> str:
    
    schema = {
        "summary": "",
        "spending_advice": ["", "", ""],
        "savings_advice": ["", "", ""],
        "risk_assessment": "",
        "investment_suggestion": ["", "", ""],
        "priority": "",
        "overall_rating": "",
        "confidence": ""
    }

    json_schema = json.dumps(schema, indent=2)

    return f"""
        You are a Certified Financial Planner.

        Analyze the user's financial profile.

        Return ONLY a valid JSON object.

        Do not return markdown.

        Do not include explanation.

        Do not wrap the JSON in code fences.

        Do not invent values.

        Base every recommendation only on the supplied financial data.

        Keep the recommendations concise and actionable.


        Return ONLY valid JSON matching this schema:

        {json_schema}
        Do not wrap JSON in markdown.
        Do not explain.
        Return only JSON.

        Financial Profile

        Persona:
        {financial_data["Persona"]}

        Financial Health Score:
        {financial_data["Financial_Health_Score"]}

        Predicted Saving Rate:
        {financial_data["Predicted_Saving_Rate"]}

        Goal Success Probability:
        {financial_data["Goal_Success_Probability"]}

        Target Amount:
        ₹{financial_data["Goal"]["Target_Amount"]}

        Timeline:
        {financial_data["Goal"]["Months"]} months

        Feasibility:
        {financial_data["Goal"]["Feasibility_Status"]}

        Estimated Monthly Saving:
        ₹{financial_data["Goal_Projection"]["Estimated_Monthly_Saving"]}

        Estimated Time:
        {financial_data["Goal_Projection"]["Estimated_Time_To_Reach_Goal"]}

        Deduction Plan:

        {financial_data["Deduction_Plan"]}
        """