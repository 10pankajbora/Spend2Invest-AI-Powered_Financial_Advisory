import requests
import json
import re
import os
from typing import Dict, Any

# Use an environment variable for the Ollama host, defaulting to localhost for local development.
OLLAMA_HOST = os.environ.get("OLLAMA_HOST", "http://localhost:11434")
OLLAMA_URL = f"{OLLAMA_HOST}/api/generate"
OLLAMA_MODEL = "phi3"  # Using a faster model is still recommended

CURRENCY_CODES_AND_NAMES = (
    r"USD|INR|EUR|GBP|JPY|AUD|CAD|"
    r"dollars?|rupees?|euros?|pounds?|yen"
)


def remove_currency_indicators(text: str) -> str:
    """Remove currency indicators attached to monetary numbers."""
    text = re.sub(
        rf"(?i)(?:[$₹€£¥]\s*|(?:{CURRENCY_CODES_AND_NAMES})\s+)(?=[+-]?\d)",
        "",
        text,
    )
    text = re.sub(
        rf"(?i)(\d(?:[\d,.]*\d)?)(?:\s*[$₹€£¥]|\s+(?:{CURRENCY_CODES_AND_NAMES})\b)",
        r"\1",
        text,
    )
    return text

def generate_financial_advice(financial_result: Dict[str, Any]) -> str:
    """
    Provides a structured, professional financial summary 
    based on the user's dashboard metrics.
    """
    goal = financial_result.get("Goal") or {}
    deduction_plan = financial_result.get("Deduction_Plan") or {}

    prompt = f"""You are a professional financial advisor. Analyze the following financial profile and provide structured advice.

Financial Profile:
- Persona: {financial_result.get('Persona')}
- Financial Health Score: {financial_result.get('Financial_Health_Score')}
- Confidence Score: {financial_result.get('Confidence_Score')}
- Goal Success Probability: {financial_result.get('Goal_Success_Probability')}%
- Target Amount: {goal.get('Target_Amount')}
- Timeline: {goal.get('Months')} months
- Deduction Plan: {deduction_plan.get('Message', 'No deduction plan available')}

IMPORTANT: Format your response EXACTLY as follows with these headers marked with **:

CURRENCY FORMATTING RULE: Never include a currency symbol, currency code, or currency name with any number. For example, write "3782 per month" instead of "$3782 per month", "INR 3782", or "3782 dollars". Apply this rule to every monetary value in the response.

**Financial Summary:** [Provide a comprehensive overview of their financial position, health score implications, and goal feasibility]

**Spending Advice:** [Specific recommendations for expense management and budget optimization]

**Savings Advice:** [Strategies to increase savings and meet their goal timeline]

**Risk Assessment:** [Analysis of financial risks and mitigation strategies]

**Investment Suggestion:** [Recommended investment approaches aligned with their profile and timeline]

Be professional, concise, and actionable. Keep total response under 500 words. And don't show word counts."""
    
    try:
        print("--- Generating AI Financial Advice ---")
        response = requests.post(
            OLLAMA_URL,
            json={
                "model": OLLAMA_MODEL,
                "prompt": prompt,
                "stream": True,  # Enable streaming
                "options": {"temperature": 0, "seed": 42}
            },
            timeout=180,
            stream=True  # Tell requests to handle as a stream
        )
        response.raise_for_status()

        full_response = []
        for line in response.iter_lines():
            if line:
                chunk = json.loads(line)
                full_response.append(chunk.get("response", ""))
                if chunk.get("done"):
                    break
        
        final_response = remove_currency_indicators("".join(full_response))
        print(f"Ollama Response (Final): {final_response[:100]}...")
        return final_response if final_response else "No AI advice available."
    except requests.exceptions.RequestException as e:
        print(f"Ollama integration error: {e}")
        return "AI advice is temporarily unavailable. Please ensure the Ollama service is running locally."
    
