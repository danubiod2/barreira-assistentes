import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  User,
  Clock,
  Filter,
  Search,
  Hand,
  CheckCircle,
  AlertTriangle,
  Info,
  Send,
  History,
  Settings,
  X,
  Smile,
  Frown,
  Meh,
  MoreVertical,
  Phone,
  Video
} from 'lucide-react';

interface Conversation {
  conversation_id: string;
  user_name: string;
  status: 'active' | 'waiting' | 'completed' | 'cancelled' | 'escalated';
  priority: 'low' | 'normal' | 'high' | 'urgent';
  department: {
    id: number;
    name: string;
    color: string;
  };
  operator?: {
    id: number;
    name: string;
  } | null;
  last_activity: string;
  message_count: number;
  last_message?: {
    content: string;
    sender_type: string;
    sent_at: string;
    sentiment?: 'positive' | 'negative' | 'neutral';
  };
}

interface Message {
  id: string;
  content: string;
  sender_type: 'user' | 'bot' | 'operator' | 'system';
  sender_name: string;
  sent_at: string;
  is_ai_generated: boolean;
  sentiment?: 'positive' | 'negative' | 'neutral';
}

const ChatMonitoring: React.FC = () => {
  // Mock Data
  const mockConversations: Conversation[] = [
    {
      conversation_id: '1',
      user_name: 'João Silva',
      status: 'active',
      priority: 'high',
      department: { id: 1, name: 'Fiscal', color: 'bg-orange-100 text-orange-800' },
      operator: { id: 1, name: 'Ana Costa' },
      last_activity: new Date().toISOString(),
      message_count: 12,
      last_message: {
        content: 'Preciso de ajuda com o DARF',
        sender_type: 'user',
        sent_at: new Date().toISOString(),
        sentiment: 'neutral'
      }
    },
    {
      conversation_id: '2',
      user_name: 'Maria Santos',
      status: 'waiting',
      priority: 'normal',
      department: { id: 2, name: 'Contábil', color: 'bg-blue-100 text-blue-800' },
      last_activity: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
      message_count: 5,
      last_message: {
        content: 'Aguardando retorno sobre o balanço',
        sender_type: 'user',
        sent_at: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        sentiment: 'negative'
      }
    },
    {
      conversation_id: '3',
      user_name: 'Carlos Oliveira',
      status: 'completed',
      priority: 'low',
      department: { id: 3, name: 'Financeiro', color: 'bg-green-100 text-green-800' },
      operator: { id: 2, name: 'Pedro Alves' },
      last_activity: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
      message_count: 8,
      last_message: {
        content: 'Obrigado pela ajuda!',
        sender_type: 'user',
        sent_at: new Date(Date.now() - 1000 * 60 * 60).toISOString(),
        sentiment: 'positive'
      }
    }
  ];

  const mockMessages: Message[] = [
    {
      id: '1',
      content: 'Olá, como posso ajudar?',
      sender_type: 'bot',
      sender_name: 'Assistente IA',
      sent_at: new Date(Date.now() - 1000 * 60 * 10).toISOString(),
      is_ai_generated: true
    },
    {
      id: '2',
      content: 'Preciso emitir um DARF atrasado',
      sender_type: 'user',
      sender_name: 'João Silva',
      sent_at: new Date(Date.now() - 1000 * 60 * 9).toISOString(),
      is_ai_generated: false,
      sentiment: 'neutral'
    },
    {
      id: '3',
      content: 'Entendi. Para qual período seria?',
      sender_type: 'operator',
      sender_name: 'Ana Costa',
      sent_at: new Date(Date.now() - 1000 * 60 * 5).toISOString(),
      is_ai_generated: false
    }
  ];

  const [conversations, setConversations] = useState<Conversation[]>(mockConversations);
  const [selectedConversation, setSelectedConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (selectedConversation) {
      setMessages(mockMessages);
    }
  }, [selectedConversation]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = () => {
    if (!inputText.trim()) return;

    const newMessage: Message = {
      id: Date.now().toString(),
      content: inputText,
      sender_type: 'operator',
      sender_name: 'Você',
      sent_at: new Date().toISOString(),
      is_ai_generated: false
    };

    setMessages([...messages, newMessage]);
    setInputText('');
  };

  const getStatusBadge = (status: string) => {
    const styles = {
      active: 'bg-green-100 text-green-800',
      waiting: 'bg-yellow-100 text-yellow-800',
      completed: 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800',
      escalated: 'bg-orange-100 text-orange-800'
    };
    const labels = {
      active: 'Ativa',
      waiting: 'Aguardando',
      completed: 'Concluída',
      cancelled: 'Cancelada',
      escalated: 'Escalada'
    };
    return (
      <span className={`px-2 py-1 rounded-full text-xs font-medium ${styles[status as keyof typeof styles]}`}>
        {labels[status as keyof typeof labels]}
      </span>
    );
  };

  return (
    <div className="flex h-[calc(100vh-2rem)] bg-card rounded-xl shadow-sm border border-border overflow-hidden">
      {/* Sidebar - Lista de Conversas */}
      <div className="w-1/3 border-r border-gray-200 flex flex-col">
        <div className="p-4 border-b border-gray-200">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Monitoramento</h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Buscar conversas..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent"
            />
          </div>
          <div className="flex gap-2 mt-3 overflow-x-auto pb-2">
            <button className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium whitespace-nowrap hover:bg-gray-200">
              Todos
            </button>
            <button className="px-3 py-1 bg-green-50 text-green-600 rounded-full text-xs font-medium whitespace-nowrap hover:bg-green-100">
              Ativas
            </button>
            <button className="px-3 py-1 bg-yellow-50 text-yellow-600 rounded-full text-xs font-medium whitespace-nowrap hover:bg-yellow-100">
              Aguardando
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.map((conv) => (
            <div
              key={conv.conversation_id}
              onClick={() => setSelectedConversation(conv)}
              className={`p-4 border-b border-gray-100 cursor-pointer hover:bg-gray-50 transition-colors ${selectedConversation?.conversation_id === conv.conversation_id ? 'bg-blue-50 hover:bg-blue-50' : ''
                }`}
            >
              <div className="flex justify-between items-start mb-1">
                <h3 className="font-medium text-gray-900">{conv.user_name}</h3>
                <span className="text-xs text-gray-500">
                  {new Date(conv.last_activity).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              </div>
              <p className="text-sm text-gray-600 truncate mb-2">
                {conv.last_message?.content}
              </p>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-xs font-medium ${conv.department.color}`}>
                    {conv.department.name}
                  </span>
                  {getStatusBadge(conv.status)}
                </div>
                {conv.operator && (
                  <div className="flex items-center text-xs text-gray-500">
                    <User className="w-3 h-3 mr-1" />
                    {conv.operator.name}
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Área do Chat */}
      <div className="flex-1 flex flex-col bg-muted/30">
        {selectedConversation ? (
          <>
            {/* Header do Chat */}
            <div className="p-4 bg-card border-b border-border flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center text-white font-medium">
                  {selectedConversation.user_name.charAt(0)}
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedConversation.user_name}</h3>
                  <div className="flex items-center gap-2 text-xs text-gray-500">
                    <span>{selectedConversation.department.name}</span>
                    <span>•</span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {new Date(selectedConversation.last_activity).toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Phone className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Video className="w-5 h-5" />
                </button>
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <MoreVertical className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mensagens */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender_type === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[70%] rounded-2xl p-4 ${msg.sender_type === 'user'
                      ? 'bg-brand-primary text-white rounded-tr-none'
                      : msg.sender_type === 'bot'
                        ? 'bg-gray-200 text-gray-800 rounded-tl-none'
                        : 'bg-white border border-gray-200 text-gray-800 rounded-tl-none'
                      }`}
                  >
                    <div className="flex items-center justify-between gap-4 mb-1">
                      <span className={`text-xs font-medium ${msg.sender_type === 'user' ? 'text-blue-100' : 'text-gray-500'}`}>
                        {msg.sender_name}
                      </span>
                      {msg.is_ai_generated && (
                        <span className="text-[10px] bg-blue-100 text-blue-800 px-1.5 py-0.5 rounded">IA</span>
                      )}
                    </div>
                    <p className="text-sm">{msg.content}</p>
                    <div className={`text-[10px] mt-1 text-right ${msg.sender_type === 'user' ? 'text-blue-100' : 'text-gray-400'}`}>
                      {new Date(msg.sent_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Input */}
            <div className="p-4 bg-card border-t border-border">
              <div className="flex items-center gap-2">
                <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100">
                  <Hand className="w-5 h-5" />
                </button>
                <input
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
                  placeholder="Digite sua mensagem ou intervenção..."
                  className="flex-1 border border-gray-300 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                />
                <button
                  onClick={handleSendMessage}
                  disabled={!inputText.trim()}
                  className="p-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-5 h-5" />
                </button>
              </div>
              <div className="flex items-center gap-4 mt-2 px-2">
                <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                  <input type="checkbox" className="rounded text-brand-primary focus:ring-brand-primary" />
                  Assumir conversa
                </label>
                <label className="flex items-center gap-2 text-xs text-gray-600 cursor-pointer">
                  <input type="checkbox" className="rounded text-brand-primary focus:ring-brand-primary" />
                  Modo invisível
                </label>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-gray-500">
            <MessageSquare className="w-16 h-16 mb-4 opacity-20" />
            <p className="text-lg font-medium">Selecione uma conversa</p>
            <p className="text-sm">Clique em uma conversa à esquerda para monitorar</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default ChatMonitoring;