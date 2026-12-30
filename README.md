# MoodBot — Personality AI Chatbot

A mood-driven AI chatbot built with **LangChain**, **Groq**, **Flask**, and **vanilla HTML/CSS/JS**. Switch between three distinct personalities — **Angry**, **Funny**, and **Sad** — through either an interactive web interface or the original terminal script.

[![Live Demo](https://img.shields.io/badge/Live%20Demo-Render-46E3B7?style=for-the-badge&logo=render&logoColor=111111)](https://moodbot-chatbot-wwzd.onrender.com)

### Live Demo

Try it live here: **[https://moodbot-chatbot-wwzd.onrender.com](https://moodbot-chatbot-wwzd.onrender.com)**

> *Note: Hosted on Render's free tier — the first request after a period of inactivity may take 30–60 seconds while the server wakes up.*

---

## Features

- **3 AI Personalities:** Angry, Funny, and Sad — each powered by a dedicated `SystemMessage` persona.
- **Mood-Adaptive Web UI:** Clean, responsive HTML/CSS/JS interface whose accent color, tagline, avatar, and starter prompts update instantly when you switch personalities.
- **Multi-Turn Conversation Memory:** Preserves conversation history (`HumanMessage` + `AIMessage`) so replies stay context-aware.
- **Creativity Control:** Adjustable `temperature` slider (`0.1` – `1.5`, default `0.9`) to tune how focused or expressive the responses are.
- **Secure Backend Proxy:** Flask handles all Groq API calls server-side so `GROQ_API_KEY` is never exposed to the browser.
- **CLI & Web Modes:** Includes both the modern web app (`app.py`) and the original terminal version (`chatbot.py`).

---

## What I Learned While Building This Project

Building MoodBot helped me understand how prompting works in practice when working with Large Language Models (LLMs):

### 1. Simple Prompt vs. System + User Prompt

#### What is a Simple Prompt?
A **simple prompt** sends only a plain question or instruction directly to the AI model, with no role or personality rules attached. The model replies in its default, neutral, assistant-style tone.

**Example:**
```python
# Simple prompt — only the user's question
response = model.invoke("Why is Monday so hard?")
print(response.content)
```
**Typical Output (Neutral):**
> *"Mondays often feel hard because you are transitioning back from the relaxation of the weekend to a structured work or school routine."*

---

#### What is a System + User Prompt?
A **system + user prompt** splits the request into distinct message roles so you control **how** the AI behaves separately from **what** the user asks:

- **`SystemMessage`** — Sets the AI's role, personality, tone, and rules (hidden instruction).
- **`HumanMessage`** — Contains the user's actual question or message.
- **`AIMessage`** — Stores previous replies so the AI remembers the conversation context.

**Example (using LangChain):**
```python
from langchain_core.messages import SystemMessage, HumanMessage

messages = [
    SystemMessage(content="You are a very funny AI agent. You respond with humor and jokes."),
    HumanMessage(content="Why is Monday so hard?")
]
response = model.invoke(messages)
print(response.content)
```
**Example Outputs with the Same User Question (`"Why is Monday so hard?"`):**
- **Funny `SystemMessage`:** *"Because Monday is basically the hangover you get from having too much fun on the weekend—except coffee barely fixes it!"*
- **Angry `SystemMessage`:** *"Because you stay up all Sunday night complaining instead of going to sleep! Stop whining and get to work!"*
- **Sad `SystemMessage`:** *"Sigh… because happiness always leaves too soon, and Monday is just there to remind us that the weekend is gone forever…"*

---

#### Direct Comparison: Simple Prompt vs. System + User Prompt

| Aspect | Simple Prompt | System + User Prompt |
| --- | --- | --- |
| **Structure** | Single text string / user query only | Separate `SystemMessage` + `HumanMessage` (+ `AIMessage` history) |
| **Control over tone & role** | Low — model uses default neutral style | High — strictly follows your assigned personality and rules |
| **Consistency** | Tone can drift across replies | Stays in character throughout the conversation |
| **Best for** | Quick one-off questions & general answers | Chatbots, assistants, tutors, roleplay, and branded AI apps |

### 2. Other Key Takeaways
- **Temperature & Creativity:** Adjusting `temperature` (set to `0.9` by default) noticeably changes response variety — lower values stay predictable and concise, while higher values produce funnier, more dramatic, or bolder replies.
- **Stateful Chat History:** Appending each `HumanMessage` and `AIMessage` to a message list turns a single-shot prompt into a real multi-turn chatbot.
- **From CLI to Web App:** Exposing the LangChain logic behind a Flask API (`/api/chat`) cleanly separates frontend UI (HTML/CSS/JS) from backend secrets and model logic.
- **Git & Security Best Practices:** Using virtual environments (`venv`), pinning dependencies in `requirements.txt`, documenting environment variables with `.env.example`, and ignoring `.env` and `venv/` via `.gitignore`.

---

## Tech Stack

- **Backend:** Python 3.11, Flask, Gunicorn
- **LLM Integration:** LangChain (`langchain-core`, `langchain-groq`), Groq (`openai/gpt-oss-120b`)
- **Frontend:** HTML5, CSS3, Vanilla JavaScript
- **Configuration:** `python-dotenv`
- **Deployment:** Render

---

## Project Structure

```text
chatbot/
├── app.py              # Flask backend serving the web UI & /api/chat endpoint
├── chatbot.py          # Original terminal-based personality chatbot
├── templates/
│   └── index.html      # Web UI markup
├── static/
│   ├── style.css       # Mood-adaptive responsive styling
│   └── script.js       # Chat state, personality switching & API client
├── requirements.txt    # Pinned Python dependencies
├── .env.example        # Environment variable template (safe to commit)
├── .gitignore          # Excludes .env, venv/, __pycache__/, and OS/IDE files
└── README.md           # Project documentation
```

---

## Getting Started

### Prerequisites

- **Python 3.10+** installed
- A free **Groq API key** from [console.groq.com](https://console.groq.com/)

### Installation

1. **Clone the repository**

   ```bash
   git clone https://github.com/meghanand1028/chatbot.git
   cd chatbot
   ```

2. **Create and activate a virtual environment**

   On Windows (PowerShell):
   ```powershell
   python -m venv venv
   .\venv\Scripts\Activate.ps1
   ```

   On macOS / Linux:
   ```bash
   python3 -m venv venv
   source venv/bin/activate
   ```

3. **Install dependencies**

   ```bash
   pip install -r requirements.txt
   ```

4. **Set up environment variables**

   Copy `.env.example` to `.env` and add your real Groq API key:

   Windows (PowerShell):
   ```powershell
   Copy-Item .env.example .env
   ```

   macOS / Linux:
   ```bash
   cp .env.example .env
   ```

   Then update `.env`:
   ```env
   GROQ_API_KEY=your_actual_groq_api_key
   ```

   Optional overrides:
   ```env
   GROQ_MODEL=openai/gpt-oss-120b
   PORT=5000
   ```

---

## How to Use

### Option 1: Web UI (Recommended)

```bash
python app.py
```

Open **`http://127.0.0.1:5000`** in your browser:
1. Pick a personality (**Angry**, **Funny**, or **Sad**) from the sidebar.
2. Adjust the **Creativity** slider if you want more focused or more expressive answers.
3. Type a message or click a starter prompt chip — press `Enter` to send (`Shift + Enter` for a new line).
4. Hover over any bot reply to **Copy** it, or click **Clear conversation** to start fresh.

### Option 2: Terminal (CLI) Version

```bash
python chatbot.py
```

1. Enter your choice:
   - `1` — Angry
   - `2` — Funny
   - `3` — Sad
2. Chat in the terminal. Type `0` to exit.

---

## API Endpoints

| Endpoint | Method | Description |
| --- | --- | --- |
| `/` | `GET` | Serves the web chat interface |
| `/api/health` | `GET` | Returns server status, active model, moods, and whether `GROQ_API_KEY` is configured |
| `/api/chat` | `POST` | Accepts `{ mood, temperature, messages }` and returns `{ reply, mood, model }` |

---

## Deployment

MoodBot is deployed on **[Render](https://render.com/)** as a Python Web Service:

- **Live URL:** [https://moodbot-chatbot-wwzd.onrender.com](https://moodbot-chatbot-wwzd.onrender.com)
- **Build Command:** `pip install -r requirements.txt`
- **Start Command:** `gunicorn app:app`
- **Environment Variable:** `GROQ_API_KEY` (configured securely in the Render dashboard)

---

## Security Note

- Never commit your `.env` file or API keys to GitHub.
- Both `.env` and `venv/` are already excluded in `.gitignore`.
- Use `.env.example` only for placeholder values.
