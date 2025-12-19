import axios from 'axios';

const API_URL = 'http://localhost:8000/api/v1';

export interface Conversation {
    id: string;
    client_phone: string;
    client_name: string;
    status: 'waiting' | 'bot' | 'active' | 'closed';
    assigned_to_id?: string;
    department?: string;
    unread_count: number;
    created_at: string;
    last_message_at: string;
}

export interface Message {
    id: string;
    sender_type: 'client' | 'bot' | 'attendant';
    content: string;
    created_at: string;
}

export const whatsappService = {
    // Get conversations (queue)
    async getConversations(status?: string): Promise<Conversation[]> {
        const params = status ? { status } : {};
        const response = await axios.get(`${API_URL}/conversations`, { params });
        return response.data;
    },

    // Get messages from a conversation
    async getMessages(conversationId: string): Promise<Message[]> {
        const response = await axios.get(`${API_URL}/conversations/${conversationId}/messages`);
        return response.data;
    },

    // Send message
    async sendMessage(conversationId: string, message: string): Promise<void> {
        await axios.post(`${API_URL}/whatsapp/send`, {
            conversation_id: conversationId,
            message
        });
    },

    // Assume conversation
    async assumeConversation(conversationId: string): Promise<void> {
        await axios.post(`${API_URL}/conversations/${conversationId}/assume`);
    },

    // Close conversation
    async closeConversation(conversationId: string): Promise<void> {
        await axios.post(`${API_URL}/conversations/${conversationId}/close`);
    },

    // Transfer conversation
    async transferConversation(
        conversationId: string,
        toUserId?: string,
        toDepartment?: string,
        reason?: string
    ): Promise<void> {
        await axios.post(`${API_URL}/conversations/${conversationId}/transfer`, {
            to_user_id: toUserId,
            to_department: toDepartment,
            reason
        });
    }
};
