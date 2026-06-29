# import google.generativeai as genai
from google import genai
from dotenv import load_dotenv
from functools import lru_cache
import os

load_dotenv()

api_key = os.getenv("GEMINI_API_KEY") or ""

if not api_key:
    raise ValueError("GEMINI_API_KEY not found or is empty in .env file or environment variables.")

client = genai.Client(api_key=api_key)

@lru_cache(maxsize=32)
def generate_content(
    prompt: str,
    temperature: float = 0.2,
    max_tokens: int = 700,
):
    """Generates content using the Gemini model with error handling."""
    try:
        interaction = client.interactions.create(
            model="gemini-2.5-flash",
            input=prompt,
            generation_config = {"temperature": temperature, "max_tokens": max_tokens}
        )
        response = interaction.output_text
        return response.strip()
    except Exception as e:
        print(f"An error occurred during Gemini content generation: {e}")
        # Re-raise the exception to be handled by the calling service
        raise
    