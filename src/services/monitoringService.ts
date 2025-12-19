import { api } from './api';

export interface SystemHealth {
    status: string;
    uptime_seconds: number;
    timestamp: string;
    components: Record<string, string>;
}

export interface MonitoringData {
    health: SystemHealth;
    database?: any;
    api?: any;
    websocket?: any;
    system?: any;
}

export const monitoringService = {
    /**
     * Get system health status
     */
    async getHealth(): Promise<SystemHealth> {
        return api.get<SystemHealth>('/monitoring/health');
    },

    /**
     * Get complete monitoring data
     */
    async getComplete(): Promise<MonitoringData> {
        return api.get<MonitoringData>('/monitoring');
    },

    /**
     * Ping endpoint for uptime checks
     */
    async ping(): Promise<{ status: string; message: string }> {
        return api.get('/monitoring/ping');
    },

    /**
     * Get database metrics
     */
    async getDatabaseMetrics(): Promise<any> {
        return api.get('/monitoring/metrics/database');
    },

    /**
     * Get API metrics
     */
    async getApiMetrics(): Promise<any> {
        return api.get('/monitoring/metrics/api');
    },

    /**
     * Get WebSocket metrics
     */
    async getWebSocketMetrics(): Promise<any> {
        return api.get('/monitoring/metrics/websocket');
    },

    /**
     * Get system metrics (CPU, RAM, Disk)
     */
    async getSystemMetrics(): Promise<any> {
        return api.get('/monitoring/metrics/system');
    },
};

export default monitoringService;
