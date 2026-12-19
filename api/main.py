
from fastapi import FastAPI

from fastapi.middleware.cors import CORSMiddleware

from api.routes import router

from api.knowledge_routes import (
    router as knowledge_router,
)


app = FastAPI(
    title="Nimbus Tech HR Assistant API",

    description=(
        "An Agentic AI-powered HR Assistant using "
        "LangGraph, RAG, ChromaDB and Groq."
    ),

    version="1.0.0",
)


allowed_origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]


app.add_middleware(
    CORSMiddleware,

    allow_origins=allowed_origins,

    allow_credentials=False,

    allow_methods=["GET", "POST"],

    allow_headers=["Content-Type"],
)


# HR Assistant routes

app.include_router(router)


# Knowledge Library routes

app.include_router(knowledge_router)


@app.get("/", tags=["System"])
def root():

    return {
        "application": "Nimbus Tech HR Assistant",
        "version": "1.0.0",
        "status": "running",
    }


@app.get("/health", tags=["System"])
def health_check():

    return {
        "status": "healthy",
        "service": "hr-assistant-api",
    }
