"""
CRUD operations for Knowledge Article entity.
"""
from app.crud.base_crud import BaseCRUD
from app.models.knowledge_article import KnowledgeArticle
from app.schemas.knowledge import KnowledgeArticleCreate, KnowledgeArticleUpdate


class KnowledgeCRUD(BaseCRUD[KnowledgeArticle, KnowledgeArticleCreate, KnowledgeArticleUpdate]):
    """CRUD operations for Knowledge Article."""
    
    def __init__(self):
        super().__init__(KnowledgeArticle)


# Create singleton instance
knowledge_crud = KnowledgeCRUD()
