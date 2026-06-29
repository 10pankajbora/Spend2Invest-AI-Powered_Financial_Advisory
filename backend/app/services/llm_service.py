import re
import json
import time
import traceback
from tracemalloc import start
from typing import Dict, Any
from app.services.gemini_service import generate_content
from app.prompts.advisor_prompt import (build_financial_advisor_prompt)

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

def generate_financial_advice(financial_result: Dict[str, Any]) -> Dict[str, Any]:

    prompt = build_financial_advisor_prompt(financial_result)

    try:

        print("Generating Gemini Financial Advice...")

        start = time.time()

        answer = generate_content(prompt, temperature=0.2, max_tokens=350,).strip()

        print(f"Gemini Advice Time: {time.time()-start:.2f}s")

        if answer.startswith("```"):
            answer = answer.replace("```json","")
            answer = answer.replace("```","")
            answer = answer.strip()

        answer = remove_currency_indicators(answer)

        try:
            start = answer.find("{")
            end = answer.rfind("}")

            if start != -1 and end != -1:
                answer = answer[start:end+1]

            return json.loads(answer)

        except json.JSONDecodeError:
            print("Invalid JSON returned by Gemini:")
            print(answer)

            return {
                "summary": "AI generated an invalid response.",
                "spending_advice": [],
                "savings_advice": [],
                "risk_assessment": "",
                "investment_suggestion": [],
                "priority": "Medium",
                "overall_rating": "Good",
                "confidence": "System"
            }

    except Exception as e:

        print("=" * 80)
        traceback.print_exc()
        print("=" * 80)

        return {
            "summary":"Financial analysis completed successfully. AI recommendations are temporarily unavailable.",
            "spending_advice":[
                "Review discretionary expenses."
            ],
            "savings_advice":[
                "Maintain consistent monthly savings."
            ],
            "risk_assessment":"Unavailable",
            "investment_suggestion":[
                "Continue investing according to your risk profile."
            ],
            "priority":"Medium",
            "overall_rating":"Good",
            "confidence":"System"
        }