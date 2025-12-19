from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional, List
from app.database import get_db
from app.api.deps import get_current_user
from app.models.user import User
from app.models.knowledge_article import KnowledgeArticle
from datetime import datetime

router = APIRouter()


# Pydantic schemas
class KnowledgeArticleCreate(BaseModel):
    title: str
    content: str
    category: Optional[str] = None
    tags: List[str] = []
    is_published: bool = False


class KnowledgeArticleUpdate(BaseModel):
    title: Optional[str] = None
    content: Optional[str] = None
    category: Optional[str] = None
    tags: Optional[List[str]] = None
    is_published: Optional[bool] = None


class KnowledgeArticleResponse(BaseModel):
    id: str
    title: str
    content: str
    category: Optional[str]
    tags: List[str]
    is_published: bool
    views: int
    created_by: Optional[str]
    created_at: datetime
    updated_at: Optional[datetime]
    
    class Config:
        from_attributes = True


# Endpoints
@router.get("/knowledge", response_model=List[KnowledgeArticleResponse])
async def list_articles(
    skip: int = 0,
    limit: int = 100,
    category: Optional[str] = None,
    is_published: Optional[bool] = None,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """List all knowledge articles"""
    query = db.query(KnowledgeArticle)
    
    if category:
        query = query.filter(KnowledgeArticle.category == category)
    
    if is_published is not None:
        query = query.filter(KnowledgeArticle.is_published == is_published)
    
    articles = query.offset(skip).limit(limit).all()
    return articles


@router.get("/knowledge/search", response_model=List[KnowledgeArticleResponse])
async def search_articles(
    q: str = Query(..., min_length=1),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Search articles by title or content"""
    search_term = f"%{q}%"
    articles = db.query(KnowledgeArticle).filter(
        (KnowledgeArticle.title.ilike(search_term)) |
        (KnowledgeArticle.content.ilike(search_term))
    ).all()
    return articles


@router.get("/knowledge/{article_id}", response_model=KnowledgeArticleResponse)
async def get_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Get a specific article by ID"""
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    # Increment views
    article.views += 1
    db.commit()
    
    return article


@router.post("/knowledge", response_model=KnowledgeArticleResponse)
async def create_article(
    article_data: KnowledgeArticleCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Create a new knowledge article"""
    article = KnowledgeArticle(
        **article_data.dict(),
        created_by=current_user.id
    )
    db.add(article)
    db.commit()
    db.refresh(article)
    return article


@router.put("/knowledge/{article_id}", response_model=KnowledgeArticleResponse)
async def update_article(
    article_id: str,
    article_data: KnowledgeArticleUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Update an article"""
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    update_data = article_data.dict(exclude_unset=True)
    for field, value in update_data.items():
        setattr(article, field, value)
    
    db.commit()
    db.refresh(article)
    return article


@router.delete("/knowledge/{article_id}")
async def delete_article(
    article_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Delete an article"""
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    db.delete(article)
    db.commit()
    return {"message": "Article deleted successfully"}


@router.post("/knowledge/{article_id}/publish")
async def toggle_publish(
    article_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    """Publish or unpublish an article"""
    article = db.query(KnowledgeArticle).filter(KnowledgeArticle.id == article_id).first()
    if not article:
        raise HTTPException(status_code=404, detail="Article not found")
    
    article.is_published = not article.is_published
    db.commit()
    db.refresh(article)
    
    return {
        "message": f"Article {'published' if article.is_published else 'unpublished'} successfully",
        "is_published": article.is_published
    }
