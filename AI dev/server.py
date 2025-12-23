import os
from flask import Flask, render_template, request, jsonify
from openai import OpenAI
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

app = Flask(__name__)

# Setup Perplexity Client
api_key = os.getenv("PERPLEXITY_API_KEY")
client = None
if api_key:
    client = OpenAI(
        api_key=api_key,
        base_url="https://api.perplexity.ai"
    )

# Chat History (Simple in-memory for demo purposes)
# In a real app, you'd want per-session history or database storage.
chat_history = [
    {
        "role": "system",
        "content": (
            "You are a highly knowledgeable Computer Science expert and teaching assistant. "
            "You also specialize in Search Browsers and how the web works. "
            "Be precise and helpful. Use Markdown for formatting code and explanations."
        ),
    }
]

@app.route('/')
def home():
    return render_template('index.html')

@app.route('/api/chat', methods=['POST'])
def chat():
    global client, chat_history
    
    if not client:
        return jsonify({"error": "API Key not configured."}), 500

    data = request.json
    user_message = data.get('message')

    if not user_message:
        return jsonify({"error": "No message provided."}), 400

    # Append user message
    chat_history.append({"role": "user", "content": user_message})

    try:
        response = client.chat.completions.create(
            model="sonar-pro",
            messages=chat_history,
            stream=False
        )
        
        bot_reply = response.choices[0].message.content
        chat_history.append({"role": "assistant", "content": bot_reply})
        
        return jsonify({"response": bot_reply})

    except Exception as e:
        return jsonify({"error": str(e)}), 500

@app.route('/api/clear', methods=['POST'])
def clear_chat():
    global chat_history
    # Keep system prompt
    chat_history = [chat_history[0]]
    return jsonify({"status": "success"})

if __name__ == '__main__':
    app.run(debug=True, port=5000)
