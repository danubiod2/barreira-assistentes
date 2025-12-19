import api from './api';

export interface DashboardStats {
    clients: {
        total: number;
        active: number;
    };
    flows: {
        total: number;
        active: number;
    };
    conversations: {
        total: number;
        open: number;
        closed: number;
    };
    messages: {
        last_30_days: number;
    };
}

export interface DashboardMetrics {
    period_days: number;
    conversations_by_status: Array<{ status: string; count: number }>;
    messages_per_day: Array<{ date: string; count: number }>;
    avg_response_time_minutes: number;
}

export interface DashboardCharts {
    daily_conversations: Array<{ date: string; count: number }>;
    conversations_by_channel: Array<{ channel: string; count: number }>;
}

class DashboardService {
    async getStats(): Promise<DashboardStats> {
        const response = await api.get('/dashboard/stats');
        return response.data;
    }

    async getMetrics(days: number = 7): Promise<DashboardMetrics> {
        const response = await api.get('/dashboard/metrics', { params: { days } });
        return response.data;
    }

    async getCharts(): Promise<DashboardCharts> {
        const response = await api.get('/dashboard/charts');
        return response.data;
    }
}

export default new DashboardService();
