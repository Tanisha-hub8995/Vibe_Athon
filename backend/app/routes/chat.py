from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List
from datetime import datetime, timezone

from app.database import get_db
from app.models.chat import Chat
from app.models.user import User
from app.schemas.places import ChatRequest, ChatResponse, ChatHistoryResponse
from app.auth.security import get_current_user
from app.services import groq_ai

router = APIRouter()


@router.post("/", response_model=ChatResponse)
async def send_message(
    req: ChatRequest,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Send a message to the AI assistant."""
    # Get or create chat
    chat = None
    if req.chat_id:
        result = await db.execute(
            select(Chat).where(Chat.id == req.chat_id, Chat.user_id == current_user.id)
        )
        chat = result.scalars().first()

    if not chat:
        chat = Chat(
            user_id=current_user.id,
            title="New Chat",
            messages=[],
            context={"lat": req.lat, "lng": req.lng, "city": req.city or ""},
        )
        db.add(chat)
        await db.commit()
        await db.refresh(chat)

    # Add user message
    messages = chat.messages or []
    messages.append({
        "role": "user",
        "content": req.message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    # Build context for AI
    ai_messages = [{"role": m["role"], "content": m["content"]} for m in messages]

    # Get AI response
    response_text = await groq_ai.chat_completion(ai_messages)

    messages.append({
        "role": "assistant",
        "content": response_text,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    })

    # Auto-generate title from first message
    if len(messages) <= 2:
        title = req.message[:50] + ("..." if len(req.message) > 50 else "")
        chat.title = title

    chat.messages = messages
    await db.commit()
    await db.refresh(chat)

    return ChatResponse(
        chat_id=chat.id,
        response=response_text,
        title=chat.title,
    )


@router.get("/history", response_model=List[ChatHistoryResponse])
async def get_chat_history(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get user's chat history."""
    result = await db.execute(
        select(Chat).where(Chat.user_id == current_user.id).order_by(Chat.created_at.desc())
    )
    chats = result.scalars().all()
    return [
        ChatHistoryResponse(
            id=c.id,
            title=c.title,
            created_at=c.created_at,
            updated_at=c.updated_at,
            message_count=len(c.messages) if c.messages else 0,
        )
        for c in chats
    ]


@router.get("/{chat_id}")
async def get_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Get specific chat conversation."""
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.user_id == current_user.id)
    )
    chat = result.scalars().first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    return {"id": chat.id, "title": chat.title, "messages": chat.messages, "created_at": chat.created_at}


@router.delete("/{chat_id}")
async def delete_chat(
    chat_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Chat).where(Chat.id == chat_id, Chat.user_id == current_user.id)
    )
    chat = result.scalars().first()
    if not chat:
        raise HTTPException(status_code=404, detail="Chat not found")
    await db.delete(chat)
    await db.commit()
    return {"message": "Chat deleted"}
