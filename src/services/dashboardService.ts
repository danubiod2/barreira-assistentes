import { api } from './api';

export interface DashboardStats {
    total_conversations: number;
    active_conversations: number;
    total_messages: number;
    total_clients: number;
    average_response_time: string;
}

export interface ChartData {
    name: string;
    value: number;
    [key: string]: any;
}

export const dashboardService = {
    /**
     * Get dashboard statistics
     */
    async getStats(): Promise<DashboardStats> {
        return api.get<DashboardStats>('/dashboard/stats');
    },

    /**
     * Get queue consumption chart data
     */
    async getQueueConsumption(): Promise<ChartData[]> {
        return api.get<ChartData[]>('/dashboard/charts/queue-consumption');
    },

    /**
     * Get contacts by day chart data
     */
    async getContactsByDay(): Promise<ChartData[]> {
        return api.get<ChartData[]>('/dashboard/charts/contacts-by-day');
    },

    /**
     * Get contacts by hour chart data
     */
    async getContactsByHour(): Promise<ChartData[]> {
        return api.get<ChartData[]>('/dashboard/charts/contacts-by-hour');
    },
};

export default dashboardService;
