# Nimbus Intelligence

Nimbus Intelligence is an agentic AI HR knowledge assistant for the fictional company Nimbus Tech. It retrieves evidence from a small multimodal HR knowledge base, reranks the results, generates a grounded answer with Groq, and evaluates the answer before returning it through a FastAPI and React interface.

The project is a portfolio demonstration. All included HR documents and company details are fictional.

## Features

- LangGraph retrieval, grading, answer generation, evaluation, retry, and fallback workflow
- ChromaDB vector storage with normalized Hugging Face embeddings
- Cross-encoder reranking before answer generation
- PDF, Markdown, Word, CSV, HTML, and image-derived knowledge
- FastAPI chat and knowledge-library endpoints
- React and TypeScript workspace with Markdown answers and source inspection
- Browser-local conversation history
- Read-only ChromaDB document inspector
- Light and dark themes with a responsive Nimbus interface

## Architecture

```mermaid
flowchart LR
    A[Demo HR documents] --> B[Load and split]
    B --> C[Hugging Face embeddings]
    C --> D[(ChromaDB)]
    Q[Employee question] --> E[Candidate retrieval]
    D --> E
    E --> F[Cross-encoder reranking]
    F --> G[LangGraph relevance grading]
    G --> H[Groq answer generation]
    H --> I[Structured answer evaluation]
    I -->|Accepted| J[FastAPI response]
    I -->|Retry once| H
    I -->|Unreliable| K[Safe fallback]
    J --> L[React workspace]
    K --> L
```

## Technology

- Python 3.14, FastAPI, LangChain, LangGraph, Groq
- ChromaDB, `all-MiniLM-L6-v2`, and `ms-marco-MiniLM-L-6-v2`
- React 19, TypeScript, Vite, Tailwind CSS, Motion

## Local setup

### Backend

Install [uv](https://docs.astral.sh/uv/), then from the project root:

```powershell
Copy-Item .env.example .env
# Add your GROQ_API_KEY to .env
uv sync
uv run python src/ingest.py
uv run uvicorn api.main:app --host 127.0.0.1 --port 8000
```

API documentation is available at `http://127.0.0.1:8000/docs`.

### Frontend

In a second terminal:

```powershell
Set-Location frontend
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://127.0.0.1:5173`.

## Verification

```powershell
uv run pytest tests/ -v

Set-Location frontend
npm run lint
npm run build
```

The saved RAG evaluation contains 30 cases and records a 26/30 (86.67%) pass rate. This is an automated case pass rate, not a claim of general factual accuracy.

## Knowledge base

The demo includes six fictional sources. Run the ingestion command to create the local Chroma database. The original evaluation used eleven indexed chunks:

| Source | Chunks |
|---|---:|
| `benefits.pdf` | 2 |
| `faq.csv` | 3 |
| `holidays.html` | 1 |
| `hr_policy.md` | 3 |
| `it_guide.docx` | 1 |
| `leave_chart.png` | 1 |

## Important limitations

- There is no employee authentication or production authorization layer.
- Conversation history is stored only in the current browser and is not model memory.
- Each question is answered independently.
- Reported sources identify retrieved documents, not claim-level citations.
- The document inspector shows stored chunks for a source, not necessarily the exact chunks used for an answer.
- The evaluator is model-based and does not guarantee factual correctness or completeness.
- Public deployment requires rate limiting, quota protection, production CORS, HTTPS, resource profiling, and a persistence decision for ChromaDB.

## Security

Keep `GROQ_API_KEY` exclusively in the backend environment. Never place it in a `VITE_` variable or frontend source. The repository ignore rules exclude real environment files, logs, caches, installed packages, and build output.
