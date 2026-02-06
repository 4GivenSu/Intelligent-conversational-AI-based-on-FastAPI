from pydantic import BaseModel
from typing import List

class Message(BaseModel):
    role: str  # system / user / assistant
    content: str

class ChatRequest(BaseModel):
    messages: List[Message]

class ChatResponse(BaseModel):
    reply: str