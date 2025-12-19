"""
API endpoints for Knowledge Article management.
"""
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.api.deps import get_db
from app.services.knowledge_service import knowledge_service
from app.schemas.knowledge import (
    KnowledgeArticleCreate,
    KnowledgeArticleUpdate,
    KnowledgeArticleResponse,
    KnowledgeArticleSearch
)
from app.core.exceptions import NotFoundException, ValidationException

router = APIRouter()


@router.get("/", response_model=List[KnowledgeArticleResponse])
def list_articles(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=1000),
    category: Optional[str] = None,
    is_published: Optional[bool] = None,
    sort_by: Optional[str] = "created_at",
    sort_desc: bool = True,
    db: Session = Depends(get_db)
):
    """
    List all knowledge articles with pagination and filtering.
    """
    try:
        filters = {}
        if category:
            filters["category"] = category
        if is_published is not None:
            filters["is_published"] = is_published
        
        articles = knowledge_service.get_all(
            db,
            skip=skip,
            limit=limit,
            filters=filters,
            sort_by=sort_by,
            sort_desc=sort_desc
        )
        return articles
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/search", response_model=List[KnowledgeArticleResponse])
def search_articles(
    q: str = Query(..., min_length=1),
    category: Optional[str] = None,
    tags: Optional[List[str]] = Query(None),
    db: Session = Depends(get_db)
):
    """
    Search knowledge articles by query, category, and tags.
    """
    try:
        articles = knowledge_service.search_articles(
            db,
            query=q,
            category=category,
            tags=tags
        )
        return articles
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/", response_model=KnowledgeArticleResponse, status_code=201)
def create_article(
    article_in: KnowledgeArticleCreate,
    db: Session = Depends(get_db)
):
    """
    Create a new knowledge article.
    """
    try:
        article = knowledge_service.create(db, obj_in=article_in)
        return article
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/{article_id}", response_model=KnowledgeArticleResponse)
def get_article(
    article_id: str,
    db: Session = Depends(get_db)
):
    """
    Get a specific knowledge article by ID.
    Increments view count.
    """
    try:
        article = knowledge_service.get_by_id_or_404(db, article_id)
        # Increment views
        article = knowledge_service.increment_views(db, article_id)
        return article
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/{article_id}", response_model=KnowledgeArticleResponse)
def update_article(
    article_id: str,
    article_in: KnowledgeArticleUpdate,
    db: Session = Depends(get_db)
):
    """
    Update an existing knowledge article.
    """
    try:
        article = knowledge_service.update(db, id=article_id, obj_in=article_in)
        return article
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/{article_id}", response_model=KnowledgeArticleResponse)
def delete_article(
    article_id: str,
    db: Session = Depends(get_db)
):
    """
    Delete a knowledge article.
    """
    try:
        article = knowledge_service.delete(db, id=article_id)
        return article
    except NotFoundException as e:
        raise HTTPException(status_code=404, detail=e.message)
    except ValidationException as e:
        raise HTTPException(status_code=422, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
