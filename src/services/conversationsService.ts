import { api } from './api';

export interface Conversation {
    id: string;
    client_phone: string;
    client_name?: string;
    status: string;
    assigned_to_id?: string;
    department?: string;
    priority: number;
    unread_count: number;
    last_message_at?: string;
    created_at: string;
    updated_at: string;
}

export interface Message {
    id: string;
    conversation_id: string;
    sender_type: 'user' | 'client' | 'bot';
    content: string;
    media_url?: string;
    status: string;
    created_at: string;
}

export interface ConversationFilters {
    skip?: number;
    limit?: number;
    status?: string;
    assigned_to_id?: string;
    department?: string;
    sort_by?: string;
    sort_desc?: boolean;
}

export const conversationsService = {
    /**
     * List conversations with filters
     */
    async list(filters?: ConversationFilters): Promise<Conversation[]> {
        return api.get<Conversation[]>('/conversations', filters);
    },

    /**
     * Get conversation by ID
     */
    async getById(id: string): Promise<Conversation> {
        return api.get<Conversation>(`/conversations/${id}`);
    },

    /**
     * Create new conversation
     */
    async create(data: Partial<Conversation>): Promise<Conversation> {
        return api.post<Conversation>('/conversations', data);
    },

    /**
     * Update conversation
     */
    async update(id: string, data: Partial<Conversation>): Promise<Conversation> {
        return api.put<Conversation>(`/conversations/${id}`, data);
    },

    /**
     * Get messages from conversation
     */
    async getMessages(conversationId: string, params?: { skip?: number; limit?: number }): Promise<Message[]> {
        return api.get<Message[]>(`/conversations/${conversationId}/messages`, params);
    },

    /**
     * Send message to conversation
     */
    async sendMessage(conversationId: string, data: {
        content: string;
        sender_type: 'user' | 'client' | 'bot';
        media_url?: string;
    }): Promise<Message> {
        return api.post<Message>(`/conversations/${conversationId}/messages`, data);
    },

    /**
     * Assign conversation to user
     */
    async assign(conversationId: string, userId: string, reason?: string): Promise<Conversation> {
        return api.post<Conversation>(`/conversations/${conversationId}/assign`, {
            user_id: userId,
            reason,
        });
    },

    /**
     * Transfer conversation to another user/department
     */
    async transfer(conversationId: string, data: {
        to_user_id?: string;
        to_department?: string;
        reason?: string;
    }): Promise<Conversation> {
        return api.post<Conversation>(`/conversations/${conversationId}/transfer`, data);
    },

    /**
     * Close conversation
     */
    async close(conversationId: string, reason?: string, notes?: string): Promise<Conversation> {
        return api.post<Conversation>(`/conversations/${conversationId}/close`, {
            reason,
            notes,
        });
    },

    /**
     * Mark conversation as read
     */
    async markAsRead(conversationId: string): Promise<Conversation> {
        return api.patch<Conversation>(`/conversations/${conversationId}/read`, {});
    },
};

export default conversationsService;
