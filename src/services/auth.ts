import api from './api';

export interface LoginCredentials {
    email: string;
    password: string;
}

export interface User {
    id: string;
    name: string;
    email: string;
    phone: string;
    perfil: string;
    status: string;
    created_at: string;
    updated_at: string;
}

class AuthService {
    private static instance: AuthService;

    private constructor() { }

    public static getInstance(): AuthService {
        if (!AuthService.instance) {
            AuthService.instance = new AuthService();
        }
        return AuthService.instance;
    }

    public async login(credentials: LoginCredentials): Promise<string> {
        const response = await api.post('/auth/login/json', credentials);
        const { access_token } = response.data;
        localStorage.setItem('access_token', access_token);
        return access_token;
    }

    public async getCurrentUser(): Promise<User> {
        const response = await api.get('/auth/me');
        return response.data;
    }

    public logout(): void {
        localStorage.removeItem('access_token');
        window.location.href = '/';
    }

    public isAuthenticated(): boolean {
        return !!localStorage.getItem('access_token');
    }
}

// Export singleton instance
export const authService = AuthService.getInstance();
