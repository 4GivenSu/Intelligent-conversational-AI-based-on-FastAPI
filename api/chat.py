from fastapi import APIRouter
from schemas.chat import ChatResponse, ChatRequest
from core.llm import chat_with_qwen

router = APIRouter()

@router.post("/chat",response_model=ChatResponse)
async def chat(req: ChatRequest):
    """
    聊天接口
    """
    reply = await chat_with_qwen(
        messages=[msg.model_dump() for msg in req.messages]
    )
    return {"reply": reply}