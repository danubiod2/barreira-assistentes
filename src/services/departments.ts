import api from './api';

export interface Department {
    id: string;
    name: string;
    description?: string;
    keywords: string[];
    responsible_users: string[];
    is_active: boolean;
    created_at: string;
    updated_at?: string;
}

export interface DepartmentCreate {
    name: string;
    description?: string;
    keywords?: string[];
    responsible_users?: string[];
    is_active?: boolean;
}

export interface DepartmentUpdate {
    name?: string;
    description?: string;
    keywords?: string[];
    responsible_users?: string[];
    is_active?: boolean;
}

class DepartmentsService {
    async getDepartments(isActive?: boolean): Promise<Department[]> {
        const params = isActive !== undefined ? { is_active: isActive } : {};
        const response = await api.get('/departments', { params });
        return response.data;
    }

    async getDepartment(id: string): Promise<Department> {
        const response = await api.get(`/departments/${id}`);
        return response.data;
    }

    async createDepartment(data: DepartmentCreate): Promise<Department> {
        const response = await api.post('/departments', data);
        return response.data;
    }

    async updateDepartment(id: string, data: DepartmentUpdate): Promise<Department> {
        const response = await api.put(`/departments/${id}`, data);
        return response.data;
    }

    async deleteDepartment(id: string): Promise<void> {
        await api.delete(`/departments/${id}`);
    }
}

export default new DepartmentsService();
