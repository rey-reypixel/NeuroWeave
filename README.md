# NeuroWeave

**An interactive lab for learning how Transformer attention works, step by step, with an AI tutor and built-in games.**

NeuroWeave runs one Transformer decoder block with NumPy and shows you every stage of it, from embeddings to the feed-forward output. You can ask a Socratic AI tutor about the matrices on your screen, and you can test what you've learned in game challenges. Teachers get a dashboard showing which topics students find confusing.

---

## Features

### Lab / Sandbox
- Type a sentence and see every stage of a Transformer block:
  token embeddings → sinusoidal positional encoding → Q / K / V → scaled dot-product scores → causal mask → softmax attention weights → context vectors → feed-forward (Linear → ReLU → Linear)
- **4 attention heads**: switch between heads to compare their attention patterns
- Matrix heatmaps labelled with your tokens

### Socratic AI Copilot
- A chat tutor (Llama 3.1 8B via Groq) that can see the tensors on your screen
- Gives short, intuitive explanations instead of dumping numbers
- Silently rates each question for **topic**, **confusion (1–10)** and **mastery (1–10)**, which feeds the dashboards

### The Arena (games)
| Game | Goal |
|---|---|
| **Attention Collapse Bounty** | Make the model put more than 95% of its attention on a single token |
| **Attention Detective** | Work out a hidden sentence from its attention matrix, with a hint |
| **Architecture Fixer** | A broken attention layer is deployed (missing √dₖ scaling, missing causal mask or missing softmax). Diagnose the bug |

### Dashboards
- **Student progress**: mastery over time
- **Teacher analytics**: confusion and mastery for each topic (Softmax, Positional Encoding, QKV Matrices, Masking, Feed Forward), with a reset option

---

## Tech stack

| Layer | Tools |
|---|---|
| Frontend | React 19, TypeScript, Vite, Zustand, Axios |
| Backend | Python, FastAPI, Pydantic, NumPy |
| AI | Groq API (`llama-3.1-8b-instant`) |
| Storage | Local JSON file (`backend/analytics.json`) |

---

## Project structure

```
NeuroWeave/
├── backend/
│   └── main.py              # FastAPI app: transformer math, copilot, arena, analytics
└── frontend/
    ├── index.html
    └── src/
        ├── App.tsx          # Tabs: Sandbox / Arena, Student / Teacher view
        ├── store/           # Zustand model store
        ├── services/        # Copilot API client
        ├── types/           # Transformer tensor types
        └── components/ui/   # MatrixVisualizer, HeadSelector, CopilotChat, Arena, dashboards
```

---

## Getting started

### Prerequisites
- Python 3.10+
- Node.js 18+
- A free [Groq API key](https://console.groq.com/keys)

### 1. Backend

```bash
cd backend
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate
pip install fastapi uvicorn numpy pydantic groq python-dotenv
echo "GROQ_API_KEY=your_key_here" > .env
uvicorn main:app --reload --port 8000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (normally http://localhost:5173). The frontend expects the API at `http://localhost:8000`.

---

## API

| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/api/v1/transformer/calculate` | Compute all 4 heads for a sentence |
| POST | `/api/v1/copilot/ask` | Ask the AI tutor (with tensor context) |
| GET | `/api/v1/student/progress` | Student mastery history |
| GET | `/api/v1/teacher/stats` | Topic analytics |
| POST | `/api/v1/teacher/clear` | Reset analytics |
| POST | `/api/v1/arena/submit` | Attention Collapse challenge |
| GET / POST | `/api/v1/arena/detective/start`, `/guess` | Attention Detective |
| GET / POST | `/api/v1/arena/fixer/start`, `/diagnose` | Architecture Fixer |

---

## Notes and limitations
- This is a teaching simulation, not a trained model. Embeddings and Q/K/V weights are seeded random matrices, so the attention patterns show how the math works, not what a real model has learned about language.
- Only one decoder block (causal self-attention) is modelled.
- Game state and analytics live in memory and in a JSON file, so this is a single-user prototype.

---

## License

[Business Source License 1.1](LICENSE)
