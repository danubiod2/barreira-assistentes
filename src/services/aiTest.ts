import api from './api';

export interface TestChatMessage {
    message: string;
    provider?: string;
    api_key?: string;
    model?: string;
}

export interface TestChatResponse {
    success: boolean;
    response?: string;
    error?: string;
}

const aiTestService = {
    testChat: async (data: TestChatMessage): Promise<TestChatResponse> => {
        const response = await api.post('/chat/test', data);
        return response.data;
    },
};

export default aiTestService;
