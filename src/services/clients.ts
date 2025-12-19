import api from './api';

export interface Client {
    id: string;
    name: string;
    email: string;
    phone?: string;
    company?: string;
    notes?: string;
    status: string;
    created_at: string;
    updated_at?: string;
}

export interface ClientCreate {
    name: string;
    email: string;
    phone?: string;
    company?: string;
    notes?: string;
    status?: string;
}

export interface ClientUpdate {
    name?: string;
    email?: string;
    phone?: string;
    company?: string;
    notes?: string;
    status?: string;
}

class ClientsService {
    async getClients(status?: string): Promise<Client[]> {
        const params = status ? { status } : {};
        const response = await api.get('/clients', { params });
        return response.data;
    }

    async getClient(id: string): Promise<Client> {
        const response = await api.get(`/clients/${id}`);
        return response.data;
    }

    async searchClients(query: string): Promise<Client[]> {
        const response = await api.get('/clients/search', { params: { q: query } });
        return response.data;
    }

    async createClient(data: ClientCreate): Promise<Client> {
        const response = await api.post('/clients', data);
        return response.data;
    }

    async updateClient(id: string, data: ClientUpdate): Promise<Client> {
        const response = await api.put(`/clients/${id}`, data);
        return response.data;
    }

    async deleteClient(id: string): Promise<void> {
        await api.delete(`/clients/${id}`);
    }
}

export default new ClientsService();
