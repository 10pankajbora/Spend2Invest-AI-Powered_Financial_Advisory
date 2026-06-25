import pandas as pd

from app.models.model_loader import clf_model, reg_model, label_encoder
from app.engine.master_engine import master_financial_advisory_engine
from app.services.llm_service import generate_financial_advice



def run_financial_advisory(data):

    user_df = pd.DataFrame([data])
    print("DataFrame:", user_df)
    print("DataFrame:", user_df)
    result = master_financial_advisory_engine(
        user_df=user_df,
        target_amount=data["target_amount"],
        months=data["months"],
        clf_model=clf_model,
        reg_model=reg_model,
        label_encoder=label_encoder
    )

    # 🔥 Add AI Layer using Ollama
    try:
        ai_advice = generate_financial_advice(result)
    except Exception as e:
        print("LLM Error:", e)
        ai_advice = "AI advice currently unavailable. Please ensure Ollama is running locally."

    result["AI_Advice"] = ai_advice

    return result