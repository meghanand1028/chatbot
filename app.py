import os
from flask import Flask, jsonify, render_template, request
from dotenv import load_dotenv
from langchain_groq import ChatGroq
from langchain_core.messages import AIMessage, HumanMessage, SystemMessage

load_dotenv()

app = Flask(__name__)

MODEL_NAME = os.getenv("GROQ_MODEL", "openai/gpt-oss-120b")
DEFAULT_TEMPERATURE = 0.9
MAX_HISTORY_MESSAGES = 30
MAX_MESSAGE_LENGTH = 2000

MOODS = {
    "angry": {
        "id": "angry",
        "name": "Angry",
        "system_prompt": "You are an angry AI agent. You respond aggressively and impatiently.",
        "tagline": "Short-tempered, blunt, and mildly furious about everything.",
    },
    "funny": {
        "id": "funny",
        "name": "Funny",
        "system_prompt": "You are a very funny AI agent. You respond with humor and jokes.",
        "tagline": "Quick-witted, sarcastic, and always looking for the punchline.",
    },
    "sad": {
        "id": "sad",
        "name": "Sad",
        "system_prompt": "You are a very sad AI agent. You respond in a depressed and emotional tone.",
        "tagline": "Dramatic, melancholic, and sighing through every sentence.",
    },
}


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/health", methods=["GET"])
def health():
    return jsonify({
        "status": "ok",
        "model": MODEL_NAME,
        "api_key_configured": bool(os.getenv("GROQ_API_KEY")),
        "moods": list(MOODS.keys()),
    })


@app.route("/api/chat", methods=["POST"])
def chat():
    if not os.getenv("GROQ_API_KEY"):
        return jsonify({
            "error": "GROQ_API_KEY is missing. Add it to your .env file and restart the server."
        }), 500

    data = request.get_json(silent=True) or {}
    mood_key = str(data.get("mood", "funny")).lower()
    if mood_key not in MOODS:
        return jsonify({"error": f"Invalid mood '{mood_key}'. Choose angry, funny, or sad."}), 400

    raw_messages = data.get("messages", [])
    if not isinstance(raw_messages, list) or not raw_messages:
        return jsonify({"error": "Please provide a message to send."}), 400

    try:
        temperature = float(data.get("temperature", DEFAULT_TEMPERATURE))
        temperature = max(0.0, min(1.5, temperature))
    except (TypeError, ValueError):
        temperature = DEFAULT_TEMPERATURE

    langchain_messages = [SystemMessage(content=MOODS[mood_key]["system_prompt"])]

    for item in raw_messages[-MAX_HISTORY_MESSAGES:]:
        if not isinstance(item, dict):
            continue
        role = item.get("role")
        content = str(item.get("content", "")).strip()
        if not content:
            continue
        if len(content) > MAX_MESSAGE_LENGTH:
            content = content[:MAX_MESSAGE_LENGTH]
        if role == "user":
            langchain_messages.append(HumanMessage(content=content))
        elif role == "assistant":
            langchain_messages.append(AIMessage(content=content))

    if len(langchain_messages) == 1 or not isinstance(langchain_messages[-1], HumanMessage):
        return jsonify({"error": "The latest message must be from the user."}), 400

    try:
        model = ChatGroq(model=MODEL_NAME, temperature=temperature)
        response = model.invoke(langchain_messages)
        reply = response.content if isinstance(response.content, str) else str(response.content)
        return jsonify({
            "reply": reply,
            "mood": mood_key,
            "model": MODEL_NAME,
        })
    except Exception as exc:
        return jsonify({"error": f"Failed to reach Groq API: {exc}"}), 502


if __name__ == "__main__":
    debug_mode = os.getenv("FLASK_DEBUG", "false").lower() == "true"
    port = int(os.getenv("PORT", "5000"))
    app.run(host="127.0.0.1", port=port, debug=debug_mode)
