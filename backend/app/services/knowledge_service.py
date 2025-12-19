"""
Service for Knowledge Article management with business logic.
"""
from sqlalchemy.orm import Session
from typing import List
from app.services.base_service import BaseService
from app.crud.knowledge_crud import knowledge_crud, KnowledgeCRUD
from app.models.knowledge_article import KnowledgeArticle
from app.schemas.knowledge import KnowledgeArticleCreate, KnowledgeArticleUpdate


class KnowledgeService(BaseService[KnowledgeArticle, KnowledgeArticleCreate, KnowledgeArticleUpdate, KnowledgeCRUD]):
    """Service for Knowledge Article entity with business logic."""
    
    def __init__(self):
        super().__init__(knowledge_crud)
    
    def search_articles(self, db: Session, query: str, category: str = None, tags: List[str] = None) -> List[KnowledgeArticle]:
        """Search knowledge articles by query, category, and tags."""
        try:
            # Get all published articles
            filters = {"is_published": True}
            if category:
                filters["category"] = category
            
            articles = self.crud.get_multi(db, filters=filters, limit=1000)
            
            # Filter by query in title or content
            if query:
                query_lower = query.lower()
                articles = [
                    article for article in articles
                    if query_lower in article.title.lower() or query_lower in article.content.lower()
                ]
            
            # Filter by tags if provided
            if tags:
                articles = [
                    article for article in articles
                    if article.tags and any(tag in article.tags for tag in tags)
                ]
            
            return articles
        except Exception as e:
            self.logger.error(f"Error searching articles: {str(e)}")
            raise
    
    def increment_views(self, db: Session, id: str) -> KnowledgeArticle:
        """Increment view count for an article."""
        try:
            article = self.crud.get_or_404(db, id)
            article.views += 1
            db.commit()
            db.refresh(article)
            return article
        except Exception as e:
            self.logger.error(f"Error incrementing views: {str(e)}")
            db.rollback()
            raise


# Create singleton instance
knowledge_service = KnowledgeService()
