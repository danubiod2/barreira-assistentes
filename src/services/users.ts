import api from './api';

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    perfil: 'Administrador' | 'Contador' | 'Cliente' | 'Atendente';
    status: 'Ativo' | 'Inativo';
    created_at: string;
    updated_at: string;
}

export interface UserCreate {
    name: string;
    email: string;
    phone: string;
    password: string;
    perfil: 'Administrador' | 'Contador' | 'Cliente' | 'Atendente';
    status?: 'Ativo' | 'Inativo';
}

export interface UserUpdate {
    name?: string;
    email?: string;
    phone?: string;
    password?: string;
    perfil?: 'Administrador' | 'Contador' | 'Cliente' | 'Atendente';
    status?: 'Ativo' | 'Inativo';
}

export const usersService = {
    async getAll(): Promise<User[]> {
        const response = await api.get('/users');
        return response.data;
    },

    async getById(id: string): Promise<User> {
        const response = await api.get(`/users/${id}`);
        return response.data;
    },

    async create(user: UserCreate): Promise<User> {
        const response = await api.post('/users', user);
        return response.data;
    },

    async update(id: string, user: UserUpdate): Promise<User> {
        const response = await api.put(`/users/${id}`, user);
        return response.data;
    },

    async delete(id: string): Promise<void> {
        await api.delete(`/users/${id}`);
    },
};
