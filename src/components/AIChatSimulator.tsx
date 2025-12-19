import React, { useState } from 'react';
import { Send, Loader } from 'lucide-react';
import aiTestService from '../services/aiTest';

interface Message {
    id: string;
    text: string;
    sender: 'user' | 'ai';
    timestamp: Date;
}

const AIChatSimulator: React.FC = () => {
    const [messages, setMessages] = useState<Message[]>([
        {
            id: '1',
            text: 'Olá! Sou o assistente de IA. Como posso ajudá-lo hoje?',
            sender: 'ai',
            timestamp: new Date()
        }
    ]);
    const [inputMessage, setInputMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const predefinedMessages = [
        "Como fazer declarações?",
        "Preciso de ajuda com RH",
        "Quais documentos necessários?",
        "Como calcular impostos?",
        "Preciso agendar consulta",
        "Estou com problema técnico"
    ];

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return;

        // Add user message
        const userMessage: Message = {
            id: Date.now().toString(),
            text: text.trim(),
            sender: 'user',
            timestamp: new Date()
        };

        setMessages(prev => [...prev, userMessage]);
        setInputMessage('');
        setIsLoading(true);

        try {
            // Call AI test endpoint
            const response = await aiTestService.testChat({
                message: text.trim()
            });

            // Add AI response
            const aiMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: response.success && response.response
                    ? response.response
                    : response.error || 'Erro ao obter resposta da IA',
                sender: 'ai',
                timestamp: new Date()
            };

            setMessages(prev => [...prev, aiMessage]);
        } catch (error) {
            // Add error message
            const errorMessage: Message = {
                id: (Date.now() + 1).toString(),
                text: 'Erro ao conectar com a IA. Verifique se as configurações estão corretas.',
                sender: 'ai',
                timestamp: new Date()
            };
            setMessages(prev => [...prev, errorMessage]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        sendMessage(inputMessage);
    };

    const handlePredefinedMessage = (message: string) => {
        sendMessage(message);
    };

    return (
        <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold mb-4">Simulador de Conversa</h3>

            {/* Chat Messages */}
            <div className="bg-gray-50 rounded-lg p-4 h-96 overflow-y-auto mb-4">
                {messages.map((message) => (
                    <div
                        key={message.id}
                        className={`mb-3 flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                    >
                        <div
                            className={`max-w-[70%] rounded-lg px-4 py-2 ${message.sender === 'user'
                                    ? 'bg-blue-600 text-white'
                                    : 'bg-white border border-gray-200 text-gray-800'
                                }`}
                        >
                            <p className="text-sm">{message.text}</p>
                            <span className="text-xs opacity-70 mt-1 block">
                                {message.timestamp.toLocaleTimeString('pt-BR', {
                                    hour: '2-digit',
                                    minute: '2-digit'
                                })}
                            </span>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start mb-3">
                        <div className="bg-white border border-gray-200 rounded-lg px-4 py-2">
                            <Loader className="w-5 h-5 animate-spin text-blue-600" />
                        </div>
                    </div>
                )}
            </div>

            {/* Input Form */}
            <form onSubmit={handleSubmit} className="flex gap-2 mb-4">
                <input
                    type="text"
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    placeholder="Digite sua mensagem..."
                    disabled={isLoading}
                    className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <button
                    type="submit"
                    disabled={isLoading || !inputMessage.trim()}
                    className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                >
                    <Send className="w-4 h-4" />
                    Enviar
                </button>
            </form>

            {/* Predefined Messages */}
            <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Mensagens Pré-definidas:</p>
                <div className="grid grid-cols-2 gap-2">
                    {predefinedMessages.map((message, index) => (
                        <button
                            key={index}
                            onClick={() => handlePredefinedMessage(message)}
                            disabled={isLoading}
                            className="text-left text-sm bg-gray-100 hover:bg-gray-200 px-3 py-2 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            "{message}"
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
};

export default AIChatSimulator;
