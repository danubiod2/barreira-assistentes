import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MessageSquare, Clock, User, Filter, RefreshCw } from 'lucide-react';
import { whatsappService, Conversation } from '../services/whatsapp';

const AttendanceQueue: React.FC = () => {
    const navigate = useNavigate();
    const [conversations, setConversations] = useState<Conversation[]>([]);
    const [filter, setFilter] = useState<string>('waiting');
    const [loading, setLoading] = useState(false);

    const loadConversations = async () => {
        setLoading(true);
        try {
            const data = await whatsappService.getConversations(filter);
            setConversations(data);
        } catch (error) {
            console.error('Erro ao carregar conversas:', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadConversations();

        // Polling a cada 5 segundos
        const interval = setInterval(loadConversations, 5000);
        return () => clearInterval(interval);
    }, [filter]);

    const handleAssumeConversation = async (conversationId: string) => {
        try {
            await whatsappService.assumeConversation(conversationId);
            navigate(`/chat/${conversationId}`);
        } catch (error) {
            console.error('Erro ao assumir conversa:', error);
            alert('Erro ao assumir conversa');
        }
    };

    const formatWaitTime = (createdAt: string) => {
        const now = new Date();
        const created = new Date(createdAt);
        const diffMs = now.getTime() - created.getTime();
        const diffMins = Math.floor(diffMs / 60000);

        if (diffMins < 1) return 'Agora';
        if (diffMins < 60) return `${diffMins}min`;
        const diffHours = Math.floor(diffMins / 60);
        if (diffHours < 24) return `${diffHours}h`;
        return `${Math.floor(diffHours / 24)}d`;
    };

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'waiting': return 'bg-yellow-100 text-yellow-800';
            case 'bot': return 'bg-blue-100 text-blue-800';
            case 'active': return 'bg-green-100 text-green-800';
            case 'closed': return 'bg-gray-100 text-gray-800';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    const getStatusLabel = (status: string) => {
        switch (status) {
            case 'waiting': return 'Aguardando';
            case 'bot': return 'Bot';
            case 'active': return 'Em Atendimento';
            case 'closed': return 'Finalizado';
            default: return status;
        }
    };

    const waitingCount = conversations.filter(c => c.status === 'waiting').length;
    const activeCount = conversations.filter(c => c.status === 'active').length;
    const botCount = conversations.filter(c => c.status === 'bot').length;

    return (
        <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100 p-6">
            <div className="max-w-7xl mx-auto">
                {/* Header */}
                <div className="mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">Fila de Atendimento WhatsApp</h1>
                    <p className="text-gray-600">Gerencie as conversas dos clientes</p>
                </div>

                {/* Stats Cards */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Aguardando</p>
                                <p className="text-2xl font-bold text-yellow-600">{waitingCount}</p>
                            </div>
                            <Clock className="w-8 h-8 text-yellow-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Em Atendimento</p>
                                <p className="text-2xl font-bold text-green-600">{activeCount}</p>
                            </div>
                            <User className="w-8 h-8 text-green-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Com Bot</p>
                                <p className="text-2xl font-bold text-blue-600">{botCount}</p>
                            </div>
                            <MessageSquare className="w-8 h-8 text-blue-600" />
                        </div>
                    </div>

                    <div className="bg-white rounded-lg shadow p-4">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-gray-600">Total</p>
                                <p className="text-2xl font-bold text-gray-900">{conversations.length}</p>
                            </div>
                            <Filter className="w-8 h-8 text-gray-600" />
                        </div>
                    </div>
                </div>

                {/* Filters */}
                <div className="bg-white rounded-lg shadow p-4 mb-6">
                    <div className="flex items-center justify-between">
                        <div className="flex space-x-2">
                            <button
                                onClick={() => setFilter('waiting')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'waiting'
                                        ? 'bg-yellow-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Aguardando ({waitingCount})
                            </button>
                            <button
                                onClick={() => setFilter('active')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'active'
                                        ? 'bg-green-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Em Atendimento ({activeCount})
                            </button>
                            <button
                                onClick={() => setFilter('bot')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === 'bot'
                                        ? 'bg-blue-600 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Bot ({botCount})
                            </button>
                            <button
                                onClick={() => setFilter('')}
                                className={`px-4 py-2 rounded-lg font-medium transition-colors ${filter === ''
                                        ? 'bg-gray-900 text-white'
                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                    }`}
                            >
                                Todos
                            </button>
                        </div>

                        <button
                            onClick={loadConversations}
                            disabled={loading}
                            className="flex items-center space-x-2 px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50"
                        >
                            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                            <span>Atualizar</span>
                        </button>
                    </div>
                </div>

                {/* Conversations List */}
                <div className="space-y-3">
                    {conversations.length === 0 ? (
                        <div className="bg-white rounded-lg shadow p-8 text-center">
                            <MessageSquare className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                            <p className="text-gray-600">Nenhuma conversa encontrada</p>
                        </div>
                    ) : (
                        conversations.map((conv) => (
                            <div
                                key={conv.id}
                                className="bg-white rounded-lg shadow hover:shadow-md transition-shadow p-4"
                            >
                                <div className="flex items-center justify-between">
                                    <div className="flex-1">
                                        <div className="flex items-center space-x-3 mb-2">
                                            <h3 className="text-lg font-semibold text-gray-900">
                                                {conv.client_name}
                                            </h3>
                                            <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(conv.status)}`}>
                                                {getStatusLabel(conv.status)}
                                            </span>
                                            {conv.unread_count > 0 && (
                                                <span className="bg-red-500 text-white px-2 py-1 rounded-full text-xs font-bold">
                                                    {conv.unread_count}
                                                </span>
                                            )}
                                        </div>

                                        <div className="flex items-center space-x-4 text-sm text-gray-600">
                                            <span className="flex items-center space-x-1">
                                                <MessageSquare className="w-4 h-4" />
                                                <span>{conv.client_phone}</span>
                                            </span>
                                            {conv.department && (
                                                <span className="flex items-center space-x-1">
                                                    <Filter className="w-4 h-4" />
                                                    <span>{conv.department}</span>
                                                </span>
                                            )}
                                            <span className="flex items-center space-x-1">
                                                <Clock className="w-4 h-4" />
                                                <span>Aguardando há {formatWaitTime(conv.created_at)}</span>
                                            </span>
                                        </div>
                                    </div>

                                    <div className="flex items-center space-x-2">
                                        {conv.status === 'waiting' && (
                                            <button
                                                onClick={() => handleAssumeConversation(conv.id)}
                                                className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 font-medium"
                                            >
                                                Assumir
                                            </button>
                                        )}
                                        {(conv.status === 'active' || conv.status === 'bot') && (
                                            <button
                                                onClick={() => navigate(`/chat/${conv.id}`)}
                                                className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 font-medium"
                                            >
                                                Abrir Chat
                                            </button>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>
        </div>
    );
};

export default AttendanceQueue;
