import api from './api';

export interface KnowledgeArticle {
    id: string;
    title: string;
    content: string;
    category?: string;
    tags: string[];
    is_published: boolean;
    views: number;
    created_by?: string;
    created_at: string;
    updated_at?: string;
}

export interface KnowledgeArticleCreate {
    title: string;
    content: string;
    category?: string;
    tags?: string[];
    is_published?: boolean;
}

export interface KnowledgeArticleUpdate {
    title?: string;
    content?: string;
    category?: string;
    tags?: string[];
    is_published?: boolean;
}

class KnowledgeService {
    async getArticles(category?: string, isPublished?: boolean): Promise<KnowledgeArticle[]> {
        const params: any = {};
        if (category) params.category = category;
        if (isPublished !== undefined) params.is_published = isPublished;

        const response = await api.get('/knowledge', { params });
        return response.data;
    }

    async getArticle(id: string): Promise<KnowledgeArticle> {
        const response = await api.get(`/knowledge/${id}`);
        return response.data;
    }

    async searchArticles(query: string): Promise<KnowledgeArticle[]> {
        const response = await api.get('/knowledge/search', { params: { q: query } });
        return response.data;
    }

    async createArticle(data: KnowledgeArticleCreate): Promise<KnowledgeArticle> {
        const response = await api.post('/knowledge', data);
        return response.data;
    }

    async updateArticle(id: string, data: KnowledgeArticleUpdate): Promise<KnowledgeArticle> {
        const response = await api.put(`/knowledge/${id}`, data);
        return response.data;
    }

    async deleteArticle(id: string): Promise<void> {
        await api.delete(`/knowledge/${id}`);
    }

    async togglePublish(id: string): Promise<{ message: string; is_published: boolean }> {
        const response = await api.post(`/knowledge/${id}/publish`);
        return response.data;
    }
}

export default new KnowledgeService();
