import React, { useState } from 'react';
import {
  MessageCircle,
  Phone,
  Settings,
  Users,
  TrendingUp,
  QrCode,
  X,
  Check,
  Send,
  Clock,
  FileText,
  Plus,
  Edit,
  Trash2,
  Calendar,
  BarChart3
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line
} from 'recharts';

interface Template {
  id: string;
  nome: string;
  mensagem: string;
  categoria: string;
}

const WhatsApp = () => {
  const [showQrModal, setShowQrModal] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [connectionStep, setConnectionStep] = useState(0);
  const [activeTab, setActiveTab] = useState<'overview' | 'templates' | 'schedule'>('overview');
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [templates, setTemplates] = useState<Template[]>([
    { id: '1', nome: 'Lembrete DARF', mensagem: 'Olá! Lembrete: O vencimento do DARF é amanhã. Não esqueça de realizar o pagamento.', categoria: 'Lembretes' },
    { id: '2', nome: 'Boas-vindas', mensagem: 'Olá! Bem-vindo à Barreira & Associados. Como podemos ajudá-lo hoje?', categoria: 'Atendimento' },
    { id: '3', nome: 'Agendamento', mensagem: 'Sua reunião está agendada para {data} às {hora}. Confirme sua presença.', categoria: 'Agendamento' },
  ]);

  const [newTemplate, setNewTemplate] = useState({ nome: '', mensagem: '', categoria: 'Lembretes' });

  const handleConnect = () => {
    setShowQrModal(true);
    setConnectionStep(0);
    setTimeout(() => setConnectionStep(1), 2000);
    setTimeout(() => {
      setIsConnected(true);
      setShowQrModal(false);
    }, 5000);
  };

  const handleSaveTemplate = () => {
    if (newTemplate.nome && newTemplate.mensagem) {
      setTemplates([...templates, { ...newTemplate, id: Date.now().toString() }]);
      setNewTemplate({ nome: '', mensagem: '', categoria: 'Lembretes' });
      setShowTemplateModal(false);
    }
  };

  const handleDeleteTemplate = (id: string) => {
    if (confirm('Deseja excluir este template?')) {
      setTemplates(templates.filter(t => t.id !== id));
    }
  };

  // Mock data for charts
  const messagesData = [
    { dia: 'Seg', enviadas: 45, recebidas: 52 },
    { dia: 'Ter', enviadas: 52, recebidas: 48 },
    { dia: 'Qua', enviadas: 48, recebidas: 55 },
    { dia: 'Qui', enviadas: 61, recebidas: 58 },
    { dia: 'Sex', enviadas: 55, recebidas: 62 },
    { dia: 'Sáb', enviadas: 28, recebidas: 32 },
    { dia: 'Dom', enviadas: 22, recebidas: 25 },
  ];

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-background min-h-screen">
      <div className="mb-8 flex flex-col md:flex-row md:justify-between md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Integração WhatsApp</h1>
          <p className="text-gray-600 mt-1">Configuração e monitoramento da integração com WhatsApp Business API</p>
        </div>
        <button
          onClick={handleConnect}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-colors shadow-sm ${isConnected
              ? 'bg-green-100 text-green-700 hover:bg-green-200'
              : 'bg-brand-primary text-white hover:bg-opacity-90'
            }`}
        >
          {isConnected ? (
            <>
              <Check className="w-5 h-5" />
              Conectado
            </>
          ) : (
            <>
              <QrCode className="w-5 h-5" />
              Conectar WhatsApp
            </>
          )}
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Mensagens Hoje</p>
              <p className="text-2xl font-bold text-gray-900">247</p>
              <p className="text-xs text-green-600 mt-1">+18% vs ontem</p>
            </div>
            <MessageCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Conversas Ativas</p>
              <p className="text-2xl font-bold text-gray-900">32</p>
              <p className="text-xs text-blue-600 mt-1">8 aguardando</p>
            </div>
            <Users className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Resposta</p>
              <p className="text-2xl font-bold text-gray-900">96.8%</p>
              <p className="text-xs text-green-600 mt-1">+2.3% vs semana</p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Status</p>
              <p className={`text-2xl font-bold ${isConnected ? 'text-green-600' : 'text-red-600'}`}>
                {isConnected ? 'Online' : 'Offline'}
              </p>
            </div>
            <div className={`w-3 h-3 rounded-full ${isConnected ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <nav className="flex space-x-4 border-b border-gray-200">
          {[
            { id: 'overview', label: 'Visão Geral', icon: BarChart3 },
            { id: 'templates', label: 'Templates', icon: FileText },
            { id: 'schedule', label: 'Agendamentos', icon: Calendar },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center space-x-2 pb-3 px-1 border-b-2 transition-colors ${activeTab === tab.id
                  ? 'border-brand-primary text-brand-primary'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Messages Chart */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Mensagens da Semana</h2>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={messagesData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="dia" />
                <YAxis />
                <Tooltip />
                <Line type="monotone" dataKey="enviadas" stroke="#10B981" strokeWidth={2} name="Enviadas" />
                <Line type="monotone" dataKey="recebidas" stroke="#3B82F6" strokeWidth={2} name="Recebidas" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          {/* Recent Messages */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Mensagens Recentes</h2>
            <div className="space-y-4">
              {[
                { from: 'João Silva', message: 'Preciso calcular o DARF do mês', time: '14:32', status: 'respondida' },
                { from: 'Maria Santos', message: 'Quando vence a DCTFWeb?', time: '14:28', status: 'respondida' },
                { from: 'Carlos Oliveira', message: 'Posso agendar uma reunião?', time: '14:15', status: 'pendente' },
                { from: 'Ana Costa', message: 'Preciso de ajuda com a folha', time: '13:58', status: 'respondida' },
              ].map((msg, index) => (
                <div key={index} className="flex items-start space-x-3 p-3 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                  <div className="w-8 h-8 bg-brand-primary rounded-full flex items-center justify-center flex-shrink-0">
                    <MessageCircle className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <p className="font-medium text-gray-900 truncate">{msg.from}</p>
                      <span className={`text-xs px-2 py-1 rounded-full ${msg.status === 'respondida' ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                        }`}>
                        {msg.status}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 truncate">{msg.message}</p>
                    <p className="text-xs text-gray-400 mt-1">{msg.time}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* API Configuration */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Configuração da API</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Token de Acesso</label>
                <input type="password" value="************************" readOnly className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Webhook URL</label>
                <input type="url" value="https://api.barreira.com/webhook/whatsapp" readOnly className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50" />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Número de Verificação</label>
                <input type="tel" value="+55 11 99999-9999" readOnly className="w-full border border-gray-300 rounded-lg px-3 py-2 bg-gray-50" />
              </div>
              <button className="w-full bg-brand-primary text-white py-2 px-4 rounded-lg hover:bg-opacity-90 transition-colors">
                Salvar Configurações
              </button>
            </div>
          </div>

          {/* Quick Stats */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Estatísticas Rápidas</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Clock className="w-5 h-5 text-blue-600" />
                  <span className="text-sm font-medium text-gray-700">Tempo Médio de Resposta</span>
                </div>
                <span className="text-sm font-bold text-gray-900">2.3 min</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Send className="w-5 h-5 text-green-600" />
                  <span className="text-sm font-medium text-gray-700">Mensagens Enviadas (Mês)</span>
                </div>
                <span className="text-sm font-bold text-gray-900">3,847</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <Users className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-gray-700">Contatos Únicos</span>
                </div>
                <span className="text-sm font-bold text-gray-900">1,234</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex items-center space-x-3">
                  <TrendingUp className="w-5 h-5 text-orange-600" />
                  <span className="text-sm font-medium text-gray-700">Taxa de Conversão</span>
                </div>
                <span className="text-sm font-bold text-gray-900">87.5%</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'templates' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Templates de Mensagens</h2>
            <button
              onClick={() => setShowTemplateModal(true)}
              className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 flex items-center space-x-2"
            >
              <Plus className="w-4 h-4" />
              <span>Novo Template</span>
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {templates.map((template) => (
              <div key={template.id} className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900">{template.nome}</h3>
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">{template.categoria}</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <button className="p-1 text-blue-600 hover:bg-blue-50 rounded">
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDeleteTemplate(template.id)}
                      className="p-1 text-red-600 hover:bg-red-50 rounded"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-gray-600 line-clamp-3">{template.mensagem}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeTab === 'schedule' && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-semibold text-gray-900">Mensagens Agendadas</h2>
            <button className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 flex items-center space-x-2">
              <Plus className="w-4 h-4" />
              <span>Agendar Mensagem</span>
            </button>
          </div>
          <div className="space-y-3">
            {[
              { template: 'Lembrete DARF', destinatarios: 45, data: '2025-11-20', hora: '09:00', status: 'Agendado' },
              { template: 'Lembrete DCTFWeb', destinatarios: 38, data: '2025-11-22', hora: '10:00', status: 'Agendado' },
              { template: 'Boas-vindas', destinatarios: 12, data: '2025-11-18', hora: '14:00', status: 'Enviado' },
            ].map((agendamento, index) => (
              <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50">
                <div className="flex items-center space-x-4">
                  <Calendar className="w-5 h-5 text-gray-400" />
                  <div>
                    <p className="font-medium text-gray-900">{agendamento.template}</p>
                    <p className="text-sm text-gray-600">{agendamento.destinatarios} destinatários</p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-900">{new Date(agendamento.data).toLocaleDateString('pt-BR')}</p>
                    <p className="text-xs text-gray-500">{agendamento.hora}</p>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${agendamento.status === 'Agendado' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                    }`}>
                    {agendamento.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Template Modal */}
      {showTemplateModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full">
            <div className="p-6 border-b border-gray-200 flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">Novo Template</h2>
              <button
                onClick={() => setShowTemplateModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Nome do Template</label>
                <input
                  type="text"
                  value={newTemplate.nome}
                  onChange={(e) => setNewTemplate({ ...newTemplate, nome: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  placeholder="Ex: Lembrete de Pagamento"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Categoria</label>
                <select
                  value={newTemplate.categoria}
                  onChange={(e) => setNewTemplate({ ...newTemplate, categoria: e.target.value })}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                >
                  <option value="Lembretes">Lembretes</option>
                  <option value="Atendimento">Atendimento</option>
                  <option value="Agendamento">Agendamento</option>
                  <option value="Notificações">Notificações</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Mensagem</label>
                <textarea
                  value={newTemplate.mensagem}
                  onChange={(e) => setNewTemplate({ ...newTemplate, mensagem: e.target.value })}
                  rows={6}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  placeholder="Digite a mensagem do template..."
                />
                <p className="text-xs text-gray-500 mt-1">
                  Use {'{nome}'}, {'{data}'}, {'{hora}'} para personalizar
                </p>
              </div>
            </div>
            <div className="p-6 border-t border-gray-200 flex items-center justify-end space-x-3">
              <button
                onClick={() => setShowTemplateModal(false)}
                className="px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Cancelar
              </button>
              <button
                onClick={handleSaveTemplate}
                className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90"
              >
                Salvar Template
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QR Code Modal */}
      {showQrModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-xl p-8 max-w-md w-full relative">
            <button
              onClick={() => setShowQrModal(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-gray-600"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="text-center">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Conectar WhatsApp</h3>

              {connectionStep === 0 ? (
                <div className="space-y-6">
                  <div className="bg-gray-100 p-4 rounded-lg inline-block">
                    <QrCode className="w-48 h-48 text-gray-800" />
                  </div>
                  <p className="text-gray-600">
                    Abra o WhatsApp no seu celular, vá em Aparelhos Conectados e escaneie o código acima.
                  </p>
                </div>
              ) : (
                <div className="space-y-6 py-12">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto">
                    <Check className="w-8 h-8 text-green-600" />
                  </div>
                  <h4 className="text-lg font-medium text-gray-900">Conectado com sucesso!</h4>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default WhatsApp;