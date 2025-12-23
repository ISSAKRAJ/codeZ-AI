import os
from openai import OpenAI
from dotenv import load_dotenv

load_dotenv()
api_key = os.getenv("PERPLEXITY_API_KEY")

if not api_key:
    print("Error: PERPLEXITY_API_KEY not found in .env")
    exit(1)

client = OpenAI(
    api_key=api_key,
    base_url="https://api.perplexity.ai"
)

print("Listing available Perplexity models...")
try:
    models = client.models.list()
    for model in models.data:
        print(f"Found model: {model.id}")
except Exception as e:
    print(f"Error listing models: {e}")
