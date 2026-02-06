from core.config import settings
from openai import OpenAI

client = OpenAI(
    api_key=settings.api_key,
    base_url=settings.base_url,
)

async def chat_with_qwen(messages: list[dict]) -> str:

    response = client.chat.completions.create(
        model="qwen3-max",
        messages=messages,
        temperature=0.7
    )

    return response.choices[0].message.content