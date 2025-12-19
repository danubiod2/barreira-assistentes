import React, { useState, useRef, useEffect } from 'react';
import {
  Send,
  Bot,
  User,
  Mic,
  Paperclip,
  MoreHorizontal,
  Sparkles,
  FileText,
  Calculator,
  TrendingUp,
  AlertCircle
} from 'lucide-react';

interface Message {
  id: string;
  type: 'user' | 'bot';
  content: string;
  timestamp: Date;
  suggestions?: string[];
  attachments?: string[];
}

const ChatBot = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'bot',
      content: 'Olá! Sou o assistente de IA da Barreira & Associados. Posso ajudar você com questões contábeis, fiscais e financeiras. Como posso ajudar hoje?',
      timestamp: new Date(),
      suggestions: [
        'Calcular DARF mensal',
        'Verificar pendências fiscais',
        'Consultar DRE do trimestre',
        'Agendar reunião contábil'
      ]
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const generateBotResponse = (userMessage: string): string => {
    const lowerMessage = userMessage.toLowerCase();

    if (lowerMessage.includes('darf') || lowerMessage.includes('imposto')) {
      return 'Com base nos seus dados contábeis, o DARF do mês atual está calculado em R$ 8.450,00. O vencimento é até o dia 20. Gostaria que eu gere o código de barras ou adicione alguma dedução?';
    }

    if (lowerMessage.includes('dre') || lowerMessage.includes('resultado')) {
      return 'Segue o resumo da DRE do último trimestre:\n\n📈 Receita Líquida: R$ 847.500\n📉 Despesas Operacionais: R$ 580.000\n💰 Lucro Líquido: R$ 267.500\n📊 Margem Líquida: 31.6%\n\nA margem está 2.3% acima do planejado. Deseja uma análise detalhada?';
    }

    if (lowerMessage.includes('pendência') || lowerMessage.includes('fiscal')) {
      return 'Encontrei 3 pendências que precisam de atenção:\n\n⚠️ EFD-Reinf - Prazo: 15/11/2025\n⚠️ DCTFWeb - Prazo: 20/11/2025\n⚠️ SPED Fiscal - Prazo: 18/11/2025\n\nTodas estão dentro do prazo, mas é bom começar a preparação. Posso ajudá-lo a verificar se há algum dado pendente?';
    }

    if (lowerMessage.includes('conciliação') || lowerMessage.includes('banco')) {
      return 'Para a conciliação bancária, posso analisar automaticamente o extrato da sua conta. Para isso, você pode:\n\n1. Anexar o extrato em PDF\n2. Conectar via API do banco (se disponível)\n3. Inserir manualmente os lançamentos\n\nQual método prefere? E que período gostaria de conciliar?';
    }

    return 'Entendi sua pergunta! Vou analisar as informações do seu cadastro e sistema contábil para fornecer uma resposta precisa. Em geral, posso ajudar com cálculos de impostos, geração de relatórios, análise de indicadores e muito mais. Poderia ser mais específico sobre o que você precisa?';
  };

  const handleSendMessage = async () => {
    if (!inputValue.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: inputValue,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsTyping(true);

    // Simular tempo de resposta da IA
    setTimeout(() => {
      const botResponse: Message = {
        id: (Date.now() + 1).toString(),
        type: 'bot',
        content: generateBotResponse(inputValue),
        timestamp: new Date(),
        suggestions: [
          'Ver detalhes',
          'Gerar relatório',
          'Agendar ação',
          'Nova consulta'
        ]
      };

      setMessages(prev => [...prev, botResponse]);
      setIsTyping(false);
    }, 1500);
  };

  const handleSuggestionClick = (suggestion: string) => {
    setInputValue(suggestion);
  };

  const handleVoiceInput = () => {
    setIsListening(!isListening);
    // Implementar reconhecimento de voz
  };

  const handleFileUpload = () => {
    // Implementar upload de arquivo
    console.log('Upload de arquivo');
  };

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar do Chat */}
      <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
        {/* Header */}
        <div className="p-4 border-b border-gray-200">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-brand-primary rounded-full flex items-center justify-center">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-semibold text-gray-900">Assistente IA</h2>
              <p className="text-sm text-green-600">● Online</p>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Ações Rápidas</h3>
          <div className="space-y-2">
            <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
              <Calculator className="w-5 h-5 text-blue-600" />
              <span className="text-sm">Calcular Impostos</span>
            </button>
            <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
              <FileText className="w-5 h-5 text-green-600" />
              <span className="text-sm">Gerar Relatório</span>
            </button>
            <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600" />
              <span className="text-sm">Análise Financeira</span>
            </button>
            <button className="w-full flex items-center space-x-3 p-3 text-left hover:bg-gray-50 rounded-lg">
              <AlertCircle className="w-5 h-5 text-orange-600" />
              <span className="text-sm">Ver Pendências</span>
            </button>
          </div>
        </div>

        {/* Estatísticas */}
        <div className="p-4 border-b border-gray-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Estatísticas da Sessão</h3>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Mensagens:</span>
              <span className="font-medium">{messages.length}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Duração:</span>
              <span className="font-medium">15 min</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Satisfação:</span>
              <span className="font-medium text-green-600">98%</span>
            </div>
          </div>
        </div>

        {/* Bot Configurations */}
        <div className="flex-1 p-4">
          <h3 className="text-sm font-medium text-gray-700 mb-3">Configurações do Bot</h3>
          <div className="space-y-3">
            <div>
              <label className="text-xs text-gray-600">Nível de Detalhamento</label>
              <select className="w-full mt-1 text-sm border border-gray-300 rounded px-2 py-1">
                <option>Simplificado</option>
                <option>Detalhado</option>
                <option>Expert</option>
              </select>
            </div>
            <div>
              <label className="text-xs text-gray-600">Especialização</label>
              <select className="w-full mt-1 text-sm border border-gray-300 rounded px-2 py-1">
                <option>Contabilidade Geral</option>
                <option>Fiscal e Tributário</option>
                <option>Financeiro</option>
                <option>Auditoria</option>
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-white border-b border-gray-200 p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <Bot className="w-8 h-8 text-brand-primary" />
              <div>
                <h1 className="text-lg font-semibold text-gray-900">Assistente Contábil IA</h1>
                <p className="text-sm text-gray-500">Especializado em contabilidade e legislação brasileira</p>
              </div>
            </div>
            <button className="p-2 hover:bg-gray-100 rounded-lg">
              <MoreHorizontal className="w-5 h-5 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {messages.map((message) => (
            <div key={message.id} className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-2xl ${message.type === 'user' ? 'order-2' : 'order-1'}`}>
                <div className={`flex items-start space-x-3 ${message.type === 'user' ? 'flex-row-reverse space-x-reverse' : ''}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center ${message.type === 'user' ? 'bg-blue-600' : 'bg-brand-primary'
                    }`}>
                    {message.type === 'user' ? (
                      <User className="w-5 h-5 text-white" />
                    ) : (
                      <Bot className="w-5 h-5 text-white" />
                    )}
                  </div>
                  <div className={`rounded-lg p-4 ${message.type === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white border border-gray-200'
                    }`}>
                    <div className="whitespace-pre-wrap">{message.content}</div>
                    <div className={`text-xs mt-2 ${message.type === 'user' ? 'text-blue-100' : 'text-gray-500'
                      }`}>
                      {message.timestamp.toLocaleTimeString('pt-BR', {
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </div>
                  </div>
                </div>

                {/* Sugestões */}
                {message.suggestions && (
                  <div className="mt-3 ml-11">
                    <div className="flex flex-wrap gap-2">
                      {message.suggestions.map((suggestion, index) => (
                        <button
                          key={index}
                          onClick={() => handleSuggestionClick(suggestion)}
                          className="px-3 py-1.5 bg-brand-light text-brand-dark text-sm rounded-full hover:bg-brand-medium transition-colors"
                        >
                          {suggestion}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex justify-start">
              <div className="max-w-2xl">
                <div className="flex items-start space-x-3">
                  <div className="w-8 h-8 rounded-full bg-brand-primary flex items-center justify-center">
                    <Bot className="w-5 h-5 text-white" />
                  </div>
                  <div className="bg-white border border-gray-200 rounded-lg p-4">
                    <div className="flex space-x-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Area */}
        <div className="bg-white border-t border-gray-200 p-4">
          <div className="flex items-end space-x-4">
            <div className="flex-1 relative">
              <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' && !e.shiftKey) {
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
                placeholder="Digite sua pergunta sobre contabilidade, impostos ou finanças..."
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary resize-none"
                rows={1}
                style={{ minHeight: '44px', maxHeight: '120px' }}
              />
            </div>
            <div className="flex space-x-2">
              <button
                onClick={handleVoiceInput}
                className={`p-3 rounded-lg transition-colors ${isListening
                    ? 'bg-red-100 text-red-600'
                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
              >
                <Mic className="w-5 h-5" />
              </button>
              <button
                onClick={handleFileUpload}
                className="p-3 bg-gray-100 text-gray-600 rounded-lg hover:bg-gray-200 transition-colors"
              >
                <Paperclip className="w-5 h-5" />
              </button>
              <button
                onClick={handleSendMessage}
                disabled={!inputValue.trim()}
                className="p-3 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChatBot;