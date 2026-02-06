from fastapi import FastAPI
from api.chat import router as chat_router

app = FastAPI(title="FastAPI-Project", description="FastAPI-Project", version="0.1.0")
app.include_router(chat_router)

