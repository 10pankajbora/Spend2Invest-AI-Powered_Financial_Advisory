import re
import time
import traceback
from app.services.chat_gemini_service import generate_chat_content
from app.prompts.chat_prompts import (build_chat_prompt)

import nltk
from nltk.stem import WordNetLemmatizer

# Ensure you have the required data
nltk.download('wordnet')
nltk.download('omw-1.4')

lemmatizer = WordNetLemmatizer()


FINANCIAL_TERMS = {
    "afford", "asset", "balance", "bank", "bike", "budget", "buy", "car", "savings", "expenses", "goals", "affordability", "investments",
    "cost", "credit", "debt", "deduction", "emi", "emergency", "expense", "affordable", "afford",
    "finance", "financial", "financially", "fund", "goal", "home", "income", "insurance", "interest",
    "invest", "investment", "loan", "money", "mortgage", "purchase", "rate",
    "retire", "return", "risk", "salary", "save", "saving", "spend", "tax",
    "timeline", "wealth",
}

CURRENCY_CODES_AND_NAMES = (
    r"USD|INR|EUR|GBP|JPY|AUD|CAD|"
    r"dollars?|rupees?|euros?|pounds?|yen"
)


def is_financial_question(question):
    # 1. Clean and tokenize the input
    words = re.findall(r"[a-z]+", question.lower())
    
    # 2. Lemmatize every word to its base form
    # 'investing' -> 'invest', 'savings' -> 'saving', 'investments' -> 'investment'
    lemmatized_words = {
        lemmatizer.lemmatize(w, pos='v') for w in words
    } | {
        lemmatizer.lemmatize(w, pos='n') for w in words
    }
    
    # 3. Check for intersection
    return bool(lemmatized_words & FINANCIAL_TERMS)

def has_ambiguous_purchase_amount(question):
    lower_question = question.lower()
    is_purchase_question = any(
        term in lower_question for term in ("afford", "buy", "purchase", "cost")
    )
    has_decimal_amount = bool(re.search(r"\b\d+\.\d+\b(?!\s*%)", lower_question))
    has_magnitude = bool(re.search(r"\b(thousand|lakh|lac|million|crore)\b", lower_question))
    return is_purchase_question and has_decimal_amount and not has_magnitude


def remove_currency_indicators(text):
    """Remove currency symbols, codes, and names attached to numbers."""
    text = re.sub(
        rf"(?i)(?:[$₹€£¥]\s*|(?:{CURRENCY_CODES_AND_NAMES})\s+)(?=[+-]?\d)",
        "",
        text,
    )
    return re.sub(
        rf"(?i)(\d(?:[\d,.]*\d)?)(?:\s*[$₹€£¥]|\s+(?:{CURRENCY_CODES_AND_NAMES})\b)",
        r"\1",
        text,
    )


# def build_financial_context(context):
#     """Keep chat prompts focused and exclude large projection/AI response data."""
#     goal = context.get("Goal") or {}
#     projection = context.get("Goal_Projection") or {}
#     deduction_plan = context.get("Deduction_Plan") or {}

#     return f"""
#         Persona: {context.get("Persona")}
#         Financial Health Score: {context.get("Financial_Health_Score")}
#         Goal Success: {context.get("Goal_Success_Probability")}%
#         Monthly Saving: {projection.get("Estimated_Monthly_Saving")}
#         Goal Timeline: {projection.get("Estimated_Time_To_Reach_Goal")}
#         Target Amount: {goal.get("Target_Amount")}
#     """.strip()


def financial_chat(question, context):
    if not is_financial_question(question):
        return (
            {"answer": "I can only answer questions about your financial profile, budget, "
                       "savings, expenses, goals, affordability, and investments."}
        )

    if has_ambiguous_purchase_amount(question):
        return (
            {"answer": "Please clarify the exact purchase amount before I assess affordability. "
                       "For example, does 1.25 mean 1.25, 1,250, 125,000, or another amount?"}
        )

    # financial_context = build_financial_context(context)

    prompt = build_chat_prompt(question, context)
    try:
        start = time.time()

        answer = generate_chat_content(prompt, temperature=0.15, max_tokens=250,)

        print(f"Gemini Chat Time: {time.time()-start:.2f}s")

        answer = remove_currency_indicators(answer)
        answer = answer.replace("```", "")
        answer = answer.strip()
        
        return {"answer": answer}
    # except Exception as e:
    #     print("Gemini Chat Error:", e)
    #     return "Sorry, I'm unable to answer right now."

    except Exception:
        traceback.print_exc()
        return {"answer": "Sorry, I'm unable to answer right now."}
