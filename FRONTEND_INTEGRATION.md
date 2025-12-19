# Frontend Integration Guide

## 🔗 Conectando React ao Backend

Este guia mostra como integrar o frontend React com o backend FastAPI.

---

## 📋 Pré-requisitos

1. **Backend rodando**: `uvicorn app.main:app --reload --port 8000`
2. **Frontend rodando**: `pnpm run dev` (porta 5173)
3. **CORS configurado** no backend

---

## 🔧 Configuração Inicial

### 1. Atualizar API Client (`src/services/api.ts`)

```typescript
import axios, { AxiosInstance } from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';

class ApiClient {
  private client: AxiosInstance;

  constructor() {
    this.client = axios.create({
      baseURL: API_BASE_URL,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Request interceptor - Add auth token
    this.client.interceptors.request.use(
      (config) => {
        const token = localStorage.getItem('access_token');
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => Promise.reject(error)
    );

    // Response interceptor - Handle errors
    this.client.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem('access_token');
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );
  }

  // Generic methods
  async get<T>(url: string, params?: any): Promise<T> {
    const response = await this.client.get<T>(url, { params });
    return response.data;
  }

  async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.post<T>(url, data);
    return response.data;
  }

  async put<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.put<T>(url, data);
    return response.data;
  }

  async patch<T>(url: string, data?: any): Promise<T> {
    const response = await this.client.patch<T>(url, data);
    return response.data;
  }

  async delete<T>(url: string): Promise<T> {
    const response = await this.client.delete<T>(url);
    return response.data;
  }
}

export const api = new ApiClient();
```

---

## 📡 Serviços por Módulo

### Clients Service (`src/services/clientsService.ts`)

```typescript
import { api } from './api';

export interface Client {
  id: string;
  nome: string;
  email: string;
  telefone?: string;
  cpf_cnpj?: string;
  tipo: 'PF' | 'PJ';
  status: string;
  created_at: string;
  updated_at: string;
}

export const clientsService = {
  // List clients
  async list(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    tipo?: string;
  }): Promise<Client[]> {
    return api.get<Client[]>('/clients', params);
  },

  // Get client by ID
  async getById(id: string): Promise<Client> {
    return api.get<Client>(`/clients/${id}`);
  },

  // Create client
  async create(data: Partial<Client>): Promise<Client> {
    return api.post<Client>('/clients', data);
  },

  // Update client
  async update(id: string, data: Partial<Client>): Promise<Client> {
    return api.put<Client>(`/clients/${id}`, data);
  },

  // Delete client
  async delete(id: string): Promise<Client> {
    return api.delete<Client>(`/clients/${id}`);
  },

  // Count clients
  async count(params?: { status?: string; tipo?: string }): Promise<number> {
    const response = await api.get<{ count: number }>('/clients/count/total', params);
    return response.count;
  },
};
```

### Conversations Service (`src/services/conversationsService.ts`)

```typescript
import { api } from './api';

export interface Conversation {
  id: string;
  client_phone: string;
  client_name?: string;
  status: string;
  assigned_to_id?: string;
  department?: string;
  unread_count: number;
  last_message_at?: string;
  created_at: string;
}

export interface Message {
  id: string;
  conversation_id: string;
  sender_type: 'user' | 'client' | 'bot';
  content: string;
  status: string;
  created_at: string;
}

export const conversationsService = {
  // List conversations
  async list(params?: {
    skip?: number;
    limit?: number;
    status?: string;
    assigned_to_id?: string;
  }): Promise<Conversation[]> {
    return api.get<Conversation[]>('/conversations', params);
  },

  // Get conversation
  async getById(id: string): Promise<Conversation> {
    return api.get<Conversation>(`/conversations/${id}`);
  },

  // Get messages
  async getMessages(conversationId: string, params?: {
    skip?: number;
    limit?: number;
  }): Promise<Message[]> {
    return api.get<Message[]>(`/conversations/${conversationId}/messages`, params);
  },

  // Send message
  async sendMessage(conversationId: string, data: {
    content: string;
    sender_type: 'user' | 'client' | 'bot';
  }): Promise<Message> {
    return api.post<Message>(`/conversations/${conversationId}/messages`, data);
  },

  // Assign conversation
  async assign(conversationId: string, userId: string, reason?: string): Promise<Conversation> {
    return api.post<Conversation>(`/conversations/${conversationId}/assign`, {
      user_id: userId,
      reason,
    });
  },

  // Close conversation
  async close(conversationId: string, reason?: string, notes?: string): Promise<Conversation> {
    return api.post<Conversation>(`/conversations/${conversationId}/close`, {
      reason,
      notes,
    });
  },

  // Mark as read
  async markAsRead(conversationId: string): Promise<Conversation> {
    return api.patch<Conversation>(`/conversations/${conversationId}/read`, {});
  },
};
```

### Dashboard Service (`src/services/dashboardService.ts`)

```typescript
import { api } from './api';

export interface DashboardStats {
  total_conversations: number;
  active_conversations: number;
  total_messages: number;
  total_clients: number;
  average_response_time: string;
}

export const dashboardService = {
  // Get stats
  async getStats(): Promise<DashboardStats> {
    return api.get<DashboardStats>('/dashboard/stats');
  },

  // Get queue consumption chart
  async getQueueConsumption(): Promise<any[]> {
    return api.get<any[]>('/dashboard/charts/queue-consumption');
  },

  // Get contacts by day chart
  async getContactsByDay(): Promise<any[]> {
    return api.get<any[]>('/dashboard/charts/contacts-by-day');
  },

  // Get contacts by hour chart
  async getContactsByHour(): Promise<any[]> {
    return api.get<any[]>('/dashboard/charts/contacts-by-hour');
  },
};
```

### Reports Service (`src/services/reportsService.ts`)

```typescript
import { api } from './api';

export const reportsService = {
  // Get conversation report
  async getConversationReport(startDate: string, endDate: string): Promise<any> {
    return api.get('/reports/conversations', { start_date: startDate, end_date: endDate });
  },

  // Get client report
  async getClientReport(startDate: string, endDate: string): Promise<any> {
    return api.get('/reports/clients', { start_date: startDate, end_date: endDate });
  },

  // Get performance report
  async getPerformanceReport(startDate: string, endDate: string): Promise<any> {
    return api.get('/reports/performance', { start_date: startDate, end_date: endDate });
  },

  // Get summary
  async getSummary(days: number = 30): Promise<any> {
    return api.get('/reports/summary', { days });
  },
};
```

### Monitoring Service (`src/services/monitoringService.ts`)

```typescript
import { api } from './api';

export const monitoringService = {
  // Get system health
  async getHealth(): Promise<any> {
    return api.get('/monitoring/health');
  },

  // Get complete monitoring
  async getComplete(): Promise<any> {
    return api.get('/monitoring');
  },

  // Ping
  async ping(): Promise<{ status: string; message: string }> {
    return api.get('/monitoring/ping');
  },
};
```

---

## 🔌 WebSocket Integration

### WebSocket Hook (`src/hooks/useWebSocket.ts`)

```typescript
import { useEffect, useRef, useState } from 'react';

const WS_BASE_URL = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/api/v1';

export function useWebSocket(conversationId: string, userId?: string) {
  const [messages, setMessages] = useState<any[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  useEffect(() => {
    // Build WebSocket URL
    const url = userId
      ? `${WS_BASE_URL}/ws/${conversationId}?user_id=${userId}`
      : `${WS_BASE_URL}/ws/${conversationId}`;

    // Create WebSocket connection
    const ws = new WebSocket(url);
    wsRef.current = ws;

    ws.onopen = () => {
      console.log('WebSocket connected');
      setIsConnected(true);
    };

    ws.onmessage = (event) => {
      const data = JSON.parse(event.data);
      
      if (data.type === 'new_message') {
        setMessages((prev) => [...prev, data.data]);
      } else if (data.type === 'typing') {
        console.log('User is typing:', data.user_id);
      }
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
    };

    ws.onclose = () => {
      console.log('WebSocket disconnected');
      setIsConnected(false);
    };

    // Cleanup on unmount
    return () => {
      ws.close();
    };
  }, [conversationId, userId]);

  // Send message
  const sendMessage = (content: string) => {
    if (wsRef.current && isConnected) {
      wsRef.current.send(JSON.stringify({
        type: 'message',
        data: { content },
      }));
    }
  };

  // Send typing indicator
  const sendTyping = () => {
    if (wsRef.current && isConnected) {
      wsRef.current.send(JSON.stringify({
        type: 'typing',
      }));
    }
  };

  return {
    messages,
    isConnected,
    sendMessage,
    sendTyping,
  };
}
```

---

## 📱 Exemplos de Uso em Componentes

### Dashboard Component

```typescript
import { useEffect, useState } from 'react';
import { dashboardService } from '../services/dashboardService';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const data = await dashboardService.getStats();
      setStats(data);
    } catch (error) {
      console.error('Error loading stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  return (
    <div>
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Conversations</h3>
          <p>{stats.total_conversations}</p>
        </div>
        <div className="stat-card">
          <h3>Active Conversations</h3>
          <p>{stats.active_conversations}</p>
        </div>
        <div className="stat-card">
          <h3>Total Messages</h3>
          <p>{stats.total_messages}</p>
        </div>
        <div className="stat-card">
          <h3>Total Clients</h3>
          <p>{stats.total_clients}</p>
        </div>
      </div>
    </div>
  );
}
```

### Chat Component with WebSocket

```typescript
import { useState } from 'react';
import { useWebSocket } from '../hooks/useWebSocket';

export function Chat({ conversationId, userId }: { conversationId: string; userId: string }) {
  const [inputValue, setInputValue] = useState('');
  const { messages, isConnected, sendMessage, sendTyping } = useWebSocket(conversationId, userId);

  const handleSend = () => {
    if (inputValue.trim()) {
      sendMessage(inputValue);
      setInputValue('');
    }
  };

  const handleTyping = () => {
    sendTyping();
  };

  return (
    <div className="chat-container">
      <div className="connection-status">
        {isConnected ? '🟢 Connected' : '🔴 Disconnected'}
      </div>
      
      <div className="messages">
        {messages.map((msg, index) => (
          <div key={index} className="message">
            {msg.content}
          </div>
        ))}
      </div>
      
      <div className="input-area">
        <input
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            handleTyping();
          }}
          onKeyPress={(e) => e.key === 'Enter' && handleSend()}
          placeholder="Type a message..."
        />
        <button onClick={handleSend}>Send</button>
      </div>
    </div>
  );
}
```

---

## 🔐 Autenticação

### Login Example

```typescript
import { api } from '../services/api';

export async function login(email: string, password: string) {
  try {
    const response = await api.post<{ access_token: string }>('/auth/login', {
      email,
      password,
    });
    
    localStorage.setItem('access_token', response.access_token);
    return response;
  } catch (error) {
    console.error('Login error:', error);
    throw error;
  }
}

export function logout() {
  localStorage.removeItem('access_token');
  window.location.href = '/login';
}
```

---

## ⚙️ Variáveis de Ambiente

Criar arquivo `.env` na raiz do frontend:

```env
VITE_API_URL=http://localhost:8000/api/v1
VITE_WS_URL=ws://localhost:8000/api/v1
```

---

## 🚀 Checklist de Integração

- [ ] Atualizar `src/services/api.ts` com interceptors
- [ ] Criar services para cada módulo
- [ ] Implementar WebSocket hook
- [ ] Configurar variáveis de ambiente
- [ ] Testar autenticação
- [ ] Testar CRUD operations
- [ ] Testar WebSocket connection
- [ ] Adicionar error handling
- [ ] Adicionar loading states
- [ ] Testar em produção

---

## 📚 Documentação Adicional

- **API Reference**: `backend/API_REFERENCE.md`
- **Swagger UI**: http://localhost:8000/docs
- **Backend README**: `backend/README.md`
