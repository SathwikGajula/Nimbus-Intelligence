from pathlib import Path

# Project directories
BASE_DIR = Path(__file__).resolve().parent.parent

DATA_DIR = BASE_DIR / "data"
CHROMA_DIR = BASE_DIR / "chroma_db"
EVAL_DIR = BASE_DIR / "eval"
ADVANCED_DIR = BASE_DIR / "advanced"

# Environment configuration
ENV_FILE = BASE_DIR / ".env"

# LLM configuration
CHAT_MODEL = "openai/gpt-oss-20b"
VISION_MODEL = "qwen/qwen3.8-27b"

# Embedding configuration
EMBED_MODEL = "sentence-transformers/all-MiniLM-L6-v2"

# Vector database
COLLECTION = "hr_assistance"

# Document chunking
CHUNK_SIZE = 500
CHUNK_OVERLAP = 100

# Retrieval configuration
TOP_K = 4
FETCH_K = 20

# Create required directories if missing
DATA_DIR.mkdir(parents=True, exist_ok=True)
CHROMA_DIR.mkdir(parents=True, exist_ok=True)
EVAL_DIR.mkdir(parents=True, exist_ok=True)
ADVANCED_DIR.mkdir(parents=True, exist_ok=True)
