import api from './api';

export interface Flow {
    id: string;
    name: string;
    description?: string;
    trigger_type: string;
    trigger_value?: string;
    steps: any[];
    is_active: boolean;
    created_by?: string;
    created_at: string;
    updated_at?: string;
}

export interface FlowCreate {
    name: string;
    description?: string;
    trigger_type: string;
    trigger_value?: string;
    steps?: any[];
    is_active?: boolean;
}

export interface FlowUpdate {
    name?: string;
    description?: string;
    trigger_type?: string;
    trigger_value?: string;
    steps?: any[];
    is_active?: boolean;
}

class FlowsService {
    async getFlows(isActive?: boolean): Promise<Flow[]> {
        const params = isActive !== undefined ? { is_active: isActive } : {};
        const response = await api.get('/flows', { params });
        return response.data;
    }

    async getFlow(id: string): Promise<Flow> {
        const response = await api.get(`/flows/${id}`);
        return response.data;
    }

    async createFlow(data: FlowCreate): Promise<Flow> {
        const response = await api.post('/flows', data);
        return response.data;
    }

    async updateFlow(id: string, data: FlowUpdate): Promise<Flow> {
        const response = await api.put(`/flows/${id}`, data);
        return response.data;
    }

    async deleteFlow(id: string): Promise<void> {
        await api.delete(`/flows/${id}`);
    }

    async toggleActivation(id: string): Promise<{ message: string; is_active: boolean }> {
        const response = await api.post(`/flows/${id}/activate`);
        return response.data;
    }

    async testFlow(id: string, testData?: any): Promise<any> {
        const response = await api.post(`/flows/${id}/test`, testData || {});
        return response.data;
    }
}

export default new FlowsService();
