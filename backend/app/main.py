from fastapi import FastAPI
from app.api import advisory_routes, simulation_routes
from fastapi.middleware.cors import CORSMiddleware
from app.api.chat import router as chat_router

app = FastAPI(
    title="AI Financial Advisory System"
)

origins = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
    "https://spend2-invest-ai-powered-financial-advisory-bufzmi9qf.vercel.app",
]

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(advisory_routes.router)
app.include_router(simulation_routes.router)

app.include_router(chat_router, prefix="/api")

@app.get("/")
def root():
    return {"status": "Financial Advisory API running"}
