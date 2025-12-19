import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Send, ArrowLeft, UserX, Users, X, Phone, Clock } from 'lucide-react';
import { whatsappService, Conversation, Message } from '../services/whatsapp';

const ChatAttendance: React.FC = () => {
    const { conversationId } = useParams<{ conversationId: string }>();
    const navigate = useNavigate();
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const [conversation, setConversation] = useState<Conversation | null>(null);
    const [messages, setMessages] = useState<Message[]>([]);
    const [inputValue, setInputValue] = useState('');
    const [sending, setSending] = useState(false);
    const [showTransferModal, setShowTransferModal] = useState(false);

    const loadConversation = async () => {
        if (!conversationId) return;

        try {
            const convs = await whatsappService.getConversations();
            const conv = convs.find(c => c.id === conversationId);
            setConversation(conv || null);
        } catch (error) {
            console.error('Erro ao carregar conversa:', error);
        }
    };

    const loadMessages = async () => {
        if (!conversationId) return;

        try {
            const msgs = await whatsappService.getMessages(conversationId);
            setMessages(msgs);
            scrollToBottom();
        } catch (error) {
            console.error('Erro ao carregar mensagens:', error);
        }
    };

    useEffect(() => {
        loadConversation();
        loadMessages();

        // Polling para novas mensagens a cada 3 segundos
        const interval = setInterval(loadMessages, 3000);
        return () => clearInterval(interval);
    }, [conversationId]);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    const handleSendMessage = async () => {
        if (!inputValue.trim() || !conversationId || sending) return;

        setSending(true);
        try {
            await whatsappService.sendMessage(conversationId, inputValue);
            setInputValue('');
            await loadMessages();
        } catch (error) {
            console.error('Erro ao enviar mensagem:', error);
            alert('Erro ao enviar mensagem');
        } finally {
            setSending(false);
        }
    };

    const handleCloseConversation = async () => {
        if (!conversationId) return;

        if (confirm('Deseja finalizar este atendimento?')) {
            try {
                await whatsappService.closeConversation(conversationId);
                navigate('/queue');
            } catch (error) {
                console.error('Erro ao finalizar conversa:', error);
                alert('Erro ao finalizar conversa');
            }
        }
    };

    const handleKeyPress = (e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const formatTime = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    };

    if (!conversation) {
        return (
            <div className="flex items-center justify-center h-screen">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
                    <p className="text-gray-600">Carregando conversa...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="flex h-screen bg-gray-100">
            {/* Sidebar - Info do Cliente */}
            <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
                <div className="p-4 border-b border-gray-200">
                    <button
                        onClick={() => navigate('/queue')}
                        className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 mb-4"
                    >
                        <ArrowLeft className="w-5 h-5" />
                        <span>Voltar para Fila</span>
                    </button>

                    <div className="flex items-center space-x-3">
                        <div className="w-12 h-12 bg-brand-primary rounded-full flex items-center justify-center text-white text-xl font-bold">
                            {conversation.client_name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="font-semibold text-gray-900">{conversation.client_name}</h2>
                            <p className="text-sm text-gray-600 flex items-center space-x-1">
                                <Phone className="w-3 h-3" />
                                <span>{conversation.client_phone}</span>
                            </p>
                        </div>
                    </div>
                </div>

                <div className="flex-1 p-4 overflow-y-auto">
                    <div className="space-y-4">
                        <div>
                            <h3 className="text-sm font-medium text-gray-700 mb-2">Informações</h3>
                            <div className="space-y-2 text-sm">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Status:</span>
                                    <span className="font-medium capitalize">{conversation.status}</span>
                                </div>
                                {conversation.department && (
                                    <div className="flex justify-between">
                                        <span className="text-gray-600">Departamento:</span>
                                        <span className="font-medium">{conversation.department}</span>
                                    </div>
                                )}
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Iniciado:</span>
                                    <span className="font-medium">
                                        {new Date(conversation.created_at).toLocaleDateString('pt-BR')}
                                    </span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="p-4 border-t border-gray-200 space-y-2">
                    <button
                        onClick={() => setShowTransferModal(true)}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 flex items-center justify-center space-x-2"
                    >
                        <Users className="w-4 h-4" />
                        <span>Transferir</span>
                    </button>
                    <button
                        onClick={handleCloseConversation}
                        className="w-full bg-red-600 text-white py-2 rounded-lg hover:bg-red-700 flex items-center justify-center space-x-2"
                    >
                        <UserX className="w-4 h-4" />
                        <span>Finalizar Atendimento</span>
                    </button>
                </div>
            </div>

            {/* Chat Area */}
            <div className="flex-1 flex flex-col">
                {/* Messages */}
                <div className="flex-1 overflow-y-auto p-6 space-y-4">
                    {messages.map((msg) => (
                        <div
                            key={msg.id}
                            className={`flex ${msg.sender_type === 'client' ? 'justify-start' : 'justify-end'}`}
                        >
                            <div
                                className={`max-w-md px-4 py-2 rounded-lg ${msg.sender_type === 'client'
                                        ? 'bg-white text-gray-900'
                                        : msg.sender_type === 'bot'
                                            ? 'bg-blue-100 text-blue-900'
                                            : 'bg-green-500 text-white'
                                    }`}
                            >
                                <p className="whitespace-pre-wrap">{msg.content}</p>
                                <p className={`text-xs mt-1 ${msg.sender_type === 'client' ? 'text-gray-500' : 'text-gray-200'
                                    }`}>
                                    {formatTime(msg.created_at)}
                                </p>
                            </div>
                        </div>
                    ))}
                    <div ref={messagesEndRef} />
                </div>

                {/* Input */}
                <div className="border-t border-gray-200 bg-white p-4">
                    <div className="flex space-x-2">
                        <input
                            type="text"
                            value={inputValue}
                            onChange={(e) => setInputValue(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Digite sua mensagem..."
                            className="flex-1 border border-gray-300 rounded-lg px-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-primary"
                            disabled={sending}
                        />
                        <button
                            onClick={handleSendMessage}
                            disabled={sending || !inputValue.trim()}
                            className="bg-green-600 text-white px-6 py-3 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2"
                        >
                            <Send className="w-5 h-5" />
                            <span>{sending ? 'Enviando...' : 'Enviar'}</span>
                        </button>
                    </div>
                </div>
            </div>

            {/* Transfer Modal */}
            {showTransferModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 w-96">
                        <div className="flex justify-between items-center mb-4">
                            <h3 className="text-lg font-semibold">Transferir Conversa</h3>
                            <button onClick={() => setShowTransferModal(false)}>
                                <X className="w-5 h-5" />
                            </button>
                        </div>
                        <p className="text-sm text-gray-600 mb-4">
                            Funcionalidade de transferência será implementada em breve.
                        </p>
                        <button
                            onClick={() => setShowTransferModal(false)}
                            className="w-full bg-gray-200 text-gray-800 py-2 rounded-lg hover:bg-gray-300"
                        >
                            Fechar
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ChatAttendance;
