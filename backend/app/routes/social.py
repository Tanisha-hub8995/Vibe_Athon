from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List, Optional

from app.database import get_db
from app.models.saved_place import SavedPlace
from app.models.review import Review
from app.models.social import CommunityPost, PostLike, Comment
from app.models.user import User
from app.schemas.places import (
    SavedPlaceCreate, SavedPlaceResponse,
    ReviewCreate, ReviewResponse,
    CommunityPostCreate, CommunityPostResponse,
    CommentCreate, CommentResponse,
)
from app.auth.security import get_current_user, get_optional_user

router = APIRouter()


# ========== Saved Places ==========
@router.post("/saved", response_model=SavedPlaceResponse)
async def toggle_save(
    save_in: SavedPlaceCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Save or unsave a place."""
    result = await db.execute(
        select(SavedPlace).where(
            SavedPlace.user_id == current_user.id,
            SavedPlace.place_id == save_in.place_id,
            SavedPlace.place_type == save_in.place_type,
        )
    )
    existing = result.scalars().first()
    if existing:
        await db.delete(existing)
        await db.commit()
        return existing

    saved = SavedPlace(
        user_id=current_user.id,
        place_id=save_in.place_id,
        place_type=save_in.place_type,
    )
    db.add(saved)
    await db.commit()
    await db.refresh(saved)
    return saved


@router.get("/saved", response_model=List[SavedPlaceResponse])
async def get_saved(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(SavedPlace).where(SavedPlace.user_id == current_user.id).order_by(SavedPlace.created_at.desc())
    )
    return result.scalars().all()


# ========== Reviews ==========
@router.post("/reviews", response_model=ReviewResponse)
async def create_review(
    review_in: ReviewCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    review = Review(
        user_id=current_user.id,
        **review_in.model_dump(),
    )
    db.add(review)
    await db.commit()
    await db.refresh(review)
    return ReviewResponse(
        **{c.name: getattr(review, c.name) for c in review.__table__.columns},
        username=current_user.username,
        avatar_url=current_user.avatar_url,
    )


@router.get("/reviews/{place_type}/{place_id}", response_model=List[ReviewResponse])
async def get_reviews(
    place_type: str,
    place_id: int,
    db: AsyncSession = Depends(get_db),
):
    result = await db.execute(
        select(Review).where(
            Review.place_type == place_type,
            Review.place_id == place_id,
        ).order_by(Review.created_at.desc())
    )
    reviews = result.scalars().all()
    response = []
    for r in reviews:
        user_result = await db.execute(select(User).where(User.id == r.user_id))
        user = user_result.scalars().first()
        response.append(ReviewResponse(
            **{c.name: getattr(r, c.name) for c in r.__table__.columns},
            username=user.username if user else "Anonymous",
            avatar_url=user.avatar_url if user else "",
        ))
    return response


# ========== Community Posts ==========
@router.get("/posts", response_model=List[CommunityPostResponse])
async def get_posts(
    user: Optional[User] = Depends(get_optional_user),
    db: AsyncSession = Depends(get_db),
):
    """Get community posts feed."""
    result = await db.execute(
        select(CommunityPost).order_by(CommunityPost.created_at.desc()).limit(50)
    )
    posts = result.scalars().all()
    response = []
    for p in posts:
        user_result = await db.execute(select(User).where(User.id == p.user_id))
        poster = user_result.scalars().first()
        # Check if current user liked
        is_liked = False
        if user:
            like_result = await db.execute(
                select(PostLike).where(PostLike.post_id == p.id, PostLike.user_id == user.id)
            )
            is_liked = like_result.scalars().first() is not None
        response.append(CommunityPostResponse(
            **{c.name: getattr(p, c.name) for c in p.__table__.columns},
            username=poster.username if poster else "Anonymous",
            avatar_url=poster.avatar_url if poster else "",
            is_liked=is_liked,
        ))
    return response


@router.post("/posts", response_model=CommunityPostResponse)
async def create_post(
    post_in: CommunityPostCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Create a community post."""
    post = CommunityPost(
        user_id=current_user.id,
        content=post_in.content,
        images=post_in.images or [],
        place_id=post_in.place_id,
        place_type=post_in.place_type or "",
    )
    db.add(post)
    await db.commit()
    await db.refresh(post)
    return CommunityPostResponse(
        **{c.name: getattr(post, c.name) for c in post.__table__.columns},
        username=current_user.username,
        avatar_url=current_user.avatar_url,
        is_liked=False,
    )


@router.post("/posts/{post_id}/like")
async def toggle_like_post(
    post_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Like or unlike a post."""
    result = await db.execute(select(CommunityPost).where(CommunityPost.id == post_id))
    post = result.scalars().first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    # Check existing like
    like_result = await db.execute(
        select(PostLike).where(PostLike.post_id == post_id, PostLike.user_id == current_user.id)
    )
    existing_like = like_result.scalars().first()

    if existing_like:
        await db.delete(existing_like)
        post.likes_count = max(0, (post.likes_count or 0) - 1)
        is_liked = False
    else:
        new_like = PostLike(user_id=current_user.id, post_id=post_id)
        db.add(new_like)
        post.likes_count = (post.likes_count or 0) + 1
        is_liked = True

    await db.commit()
    return {"likes_count": post.likes_count, "is_liked": is_liked}


@router.get("/posts/{post_id}/comments", response_model=List[CommentResponse])
async def get_comments(
    post_id: int,
    db: AsyncSession = Depends(get_db),
):
    """Get comments for a post."""
    result = await db.execute(
        select(Comment).where(Comment.post_id == post_id).order_by(Comment.created_at.asc())
    )
    comments_list = result.scalars().all()
    response = []
    for c in comments_list:
        user_result = await db.execute(select(User).where(User.id == c.user_id))
        commenter = user_result.scalars().first()
        response.append(CommentResponse(
            **{c_col.name: getattr(c, c_col.name) for c_col in c.__table__.columns},
            username=commenter.username if commenter else "Anonymous",
            avatar_url=commenter.avatar_url if commenter else "",
        ))
    return response


@router.post("/posts/{post_id}/comments", response_model=CommentResponse)
async def add_comment(
    post_id: int,
    comment_in: CommentCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
):
    """Add a comment to a post."""
    # Verify post exists
    result = await db.execute(select(CommunityPost).where(CommunityPost.id == post_id))
    post = result.scalars().first()
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")

    comment = Comment(
        user_id=current_user.id,
        post_id=post_id,
        content=comment_in.content,
    )
    db.add(comment)
    post.comments_count = (post.comments_count or 0) + 1
    await db.commit()
    await db.refresh(comment)

    return CommentResponse(
        **{c.name: getattr(comment, c.name) for c in comment.__table__.columns},
        username=current_user.username,
        avatar_url=current_user.avatar_url,
    )
