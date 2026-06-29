import os
from functools import lru_cache

import google.generativeai as genai
from dotenv import load_dotenv

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY") or ""

if not api_key:
    raise ValueError("GEMINI_API_KEY not found or is empty in .env file or environment variables.")

genai.configure(api_key=api_key)

# Use the recommended 'GenerativeModel' and the 'gemini-flash-latest' model for chat.
chat_model = genai.GenerativeModel("gemini-3.1-flash-lite")

@lru_cache(maxsize=32)
def generate_chat_content(
    prompt: str,
    temperature: float = 0.2,
    max_tokens: int = 250,
):
    """Generates conversational content using the Gemini model."""
    try:
        response = chat_model.generate_content(
            prompt,
            generation_config={"temperature": temperature, "max_output_tokens": max_tokens},
        )
        return response.text.strip()
    except Exception as e:
        print(f"An error occurred during Gemini content generation: {e}")
        # Re-raise the exception to be handled by the calling service
        raise
    