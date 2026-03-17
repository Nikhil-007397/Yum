from flask import Flask, request, jsonify
import requests
from flask_cors import CORS

app = Flask(__name__)
CORS(app)  # allow your frontend to call backend

# 🔑 Replace with your Gemini API key
API_KEY = "AIzaSyAQx14ki76qiZTqfSrdAQxl5hYgg3Kf5IQ"
MODEL = "gemini-1.5"

@app.route("/chat", methods=["POST"])
def chat():
    user_message = request.json.get("message", "")
    if not user_message:
        return jsonify({"reply": "Please type something!"})

    # ✅ Prompt for expert cooking assistant
    prompt_text = f"""
You are an expert cooking assistant for a website called NICE COOKING.
You know recipes, ingredients, cooking tips, and step-by-step instructions.
Always give clear, practical answers.
If the user provides ingredients, suggest recipes they can make.
User question: {user_message}
"""

    # 🌟 Gemini v1beta2 generateMessage endpoint (reliable)
    url = f"https://generativelanguage.googleapis.com/v1beta2/models/{MODEL}:generateMessage?key={API_KEY}"

    data = {
        "prompt": {
            "messages": [
                {
                    "author": "user",
                    "content": [{"type": "text", "text": prompt_text}]
                }
            ]
        },
        "temperature": 0.7,
        "maxOutputTokens": 500
    }

    try:
        response = requests.post(url, json=data)
        result = response.json()

        # 🔹 Debug: see full response in terminal
        print(result)

        # ✅ Extract bot reply
        reply = result["candidates"][0]["content"][0]["text"]

    except Exception as e:
        reply = f"⚠️ Error: {e}"

    return jsonify({"reply": reply})


if __name__ == "__main__":
    app.run(debug=True)