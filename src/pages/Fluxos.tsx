import React, { useState, useEffect } from 'react';
import {
  Plus,
  Settings,
  Play,
  Edit,
  Trash2,
  Download,
  Upload,
  CheckCircle,
  FileText,
  Workflow,
  GitBranch,
  Clock,
  User,
  TrendingUp,
  Search,
  ZoomIn,
  ZoomOut,
  Undo,
  Redo,
  Layout,
  MessageSquare,
  AlertCircle,
  Target
} from 'lucide-react';
import flowsService, { Flow as APIFlow } from '../services/flows';
import {
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area as RechartsArea
} from 'recharts';

const Area = RechartsArea as any;
import FlowEditor from '../components/FlowEditor';

// Use API Flow type and extend for UI
type FlowStatus = 'draft' | 'active' | 'inactive' | 'archived';

interface Flow extends Omit<APIFlow, 'is_active' | 'steps' | 'created_at' | 'updated_at'> {
  status: FlowStatus;
  nodeCount: number;
  lastModified: string;
  steps?: any[];
}

interface NodeType {
  type: string;
  name: string;
  description: string;
  icon: string;
  color: string;
  category: string;
}

const Fluxos: React.FC = () => {
  const [flows, setFlows] = useState<Flow[]>([]);
  const [selectedFlow, setSelectedFlow] = useState<Flow | null>(null);
  const [showBuilder, setShowBuilder] = useState(false);
  const [nodeTypes] = useState<NodeType[]>([
    {
      type: 'StartFlow',
      name: 'Início',
      description: 'Ponto inicial do fluxo',
      icon: 'play',
      color: 'bg-purple-100 text-purple-800',
      category: 'start'
    },
    {
      type: 'Chat',
      name: 'Mensagem',
      description: 'Enviar mensagem para o usuário',
      icon: 'message-circle',
      color: 'bg-blue-100 text-blue-800',
      category: 'communication'
    },
    {
      type: 'Conditional',
      name: 'Condição',
      description: 'Lógica condicional',
      icon: 'help-circle',
      color: 'bg-yellow-100 text-yellow-800',
      category: 'logic'
    },
    {
      type: 'TransferAgent',
      name: 'Transferência',
      description: 'Transferir para agente humano',
      icon: 'user-tie',
      color: 'bg-purple-100 text-purple-800',
      category: 'transfer'
    },
    {
      type: 'EndFlow',
      name: 'Fim',
      description: 'Finalizar o fluxo',
      icon: 'stop',
      color: 'bg-red-100 text-red-800',
      category: 'end'
    },
    {
      type: 'Jump',
      name: 'Saltar',
      description: 'Ir para outro fluxo',
      icon: 'share',
      color: 'bg-green-100 text-green-800',
      category: 'navigation'
    },
    {
      type: 'StartInactivity',
      name: 'Inatividade',
      description: 'Timeout por inatividade',
      icon: 'clock',
      color: 'bg-orange-100 text-orange-800',
      category: 'timeout'
    }
  ]);

  const [activeTab, setActiveTab] = useState<'list' | 'builder' | 'templates' | 'analytics'>('list');
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');

  const filteredFlows = flows.filter(flow => {
    const matchesSearch = flow.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      flow.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'Todos' || flow.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  // Load flows from API
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadFlows();
  }, []);

  const loadFlows = async () => {
    try {
      setLoading(true);
      setError(null);
      const apiFlows = await flowsService.getFlows();

      // Convert API flows to UI format
      const uiFlows: Flow[] = apiFlows.map(flow => ({
        ...flow,
        status: flow.is_active ? 'active' : 'draft',
        nodeCount: flow.steps?.length || 0,
        lastModified: new Date(flow.updated_at || flow.created_at).toLocaleDateString('pt-BR')
      }));

      setFlows(uiFlows);
    } catch (err) {
      console.error('Error loading flows:', err);
      setError('Erro ao carregar fluxos. Tente novamente.');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateFlow = () => {
    setSelectedFlow(null);
    setShowBuilder(true);
    setActiveTab('builder');
  };

  const handleEditFlow = (flow: Flow) => {
    setSelectedFlow(flow);
    setShowBuilder(true);
    setActiveTab('builder');
  };

  const handleDeleteFlow = async (flowId: string) => {
    if (confirm('Tem certeza que deseja excluir este fluxo?')) {
      try {
        await flowsService.deleteFlow(flowId);
        await loadFlows(); // Reload list
        alert('✅ Fluxo excluído com sucesso!');
      } catch (error) {
        console.error('Error deleting flow:', error);
        alert('❌ Erro ao excluir fluxo');
      }
    }
  };

  const handleExportFlow = (flow: Flow) => {
    // Simular exportação
    const data = {
      flow_id: flow.id,
      flow_name: flow.name,
      ezflow_data: {
        nodes: [
          { id: 'start', type: 'StartFlow', data: { title: 'Início' } }
        ],
        edges: []
      },
      exported_at: new Date().toISOString()
    };

    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${flow.name}.ezflow`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportFlow = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const data = JSON.parse(e.target?.result as string);
          console.log('Fluxo importado:', data);
          alert('Fluxo importado com sucesso!');
        } catch (error) {
          alert('Erro ao importar arquivo. Verifique se é um JSON válido.');
        }
      };
      reader.readAsText(file);
    }
  };

  const getStatusBadge = (status: Flow['status']) => {
    const styles = {
      draft: 'bg-gray-100 text-gray-800',
      active: 'bg-green-100 text-green-800',
      inactive: 'bg-yellow-100 text-yellow-800',
      archived: 'bg-red-100 text-red-800'
    };

    const labels = {
      draft: 'Rascunho',
      active: 'Ativo',
      inactive: 'Inativo',
      archived: 'Arquivado'
    };

    return (
      <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${styles[status]}`}>
        {labels[status]}
      </span>
    );
  };

  const FlowBuilder = () => {
    const [showEditor, setShowEditor] = useState(false);
    const [currentFlow, setCurrentFlow] = useState<Flow | null>(null);

    const handleOpenEditor = (flow?: Flow) => {
      setCurrentFlow(flow || null);
      setShowEditor(true);
    };

    interface FlowData {
      name: string;
      description?: string;
      nodes?: any[]; // Keeping any for nodes as structure is complex, but could be typed better if needed
    }

    const handleSaveFlow = async (flowData: FlowData) => {
      try {
        if (currentFlow) {
          // Update existing flow
          await flowsService.updateFlow(currentFlow.id, {
            name: flowData.name,
            description: flowData.description,
            steps: flowData.nodes || []
          });
          alert('✅ Fluxo atualizado com sucesso!');
        } else {
          // Create new flow
          await flowsService.createFlow({
            name: flowData.name,
            description: flowData.description || '',
            trigger_type: 'manual',
            steps: flowData.nodes || [],
            is_active: false
          });
          alert('✅ Fluxo criado com sucesso!');
        }
        await loadFlows(); // Reload list
        setShowEditor(false);
      } catch (error) {
        console.error('Error saving flow:', error);
        alert('❌ Erro ao salvar fluxo');
      }
    };

    return (
      <div className="space-y-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Editor EZFlow</h3>
              <p className="text-sm text-gray-600">
                {currentFlow ? `Editando: ${currentFlow.name}` : 'Criando novo fluxo com drag & drop visual'}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              <button
                onClick={() => handleOpenEditor()}
                className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 shadow-sm transition-all"
              >
                <Plus className="w-4 h-4" />
                <span>Novo Fluxo</span>
              </button>
              {selectedFlow && (
                <button
                  onClick={() => handleOpenEditor(selectedFlow)}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 shadow-sm transition-all"
                >
                  <Edit className="w-4 h-4" />
                  <span>Editar Selecionado</span>
                </button>
              )}
            </div>
          </div>

          {/* Visualização do editor ou placeholder */}
          {!showEditor ? (
            <div className="relative min-h-[600px] h-[calc(100vh-400px)] max-h-[800px] bg-gray-50 rounded-xl border border-gray-200 overflow-hidden group">
              {/* Grid Background Pattern */}
              <div className="absolute inset-0" style={{
                backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                backgroundSize: '20px 20px'
              }}></div>

              {/* Toolbar Mockup */}
              <div className="absolute top-4 left-4 flex flex-col space-y-2 bg-white p-2 rounded-lg shadow-md border border-gray-200 z-10">
                <button className="p-2 hover:bg-gray-100 rounded text-gray-600" title="Zoom In"><ZoomIn className="w-4 h-4" /></button>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-600" title="Zoom Out"><ZoomOut className="w-4 h-4" /></button>
                <div className="h-px bg-gray-200 my-1"></div>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-600" title="Undo"><Undo className="w-4 h-4" /></button>
                <button className="p-2 hover:bg-gray-100 rounded text-gray-600" title="Redo"><Redo className="w-4 h-4" /></button>
              </div>

              {/* Center Content */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="text-center bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-xl border border-gray-100 max-w-lg">
                  <div className="w-20 h-20 bg-blue-100 rounded-2xl flex items-center justify-center mx-auto mb-6 shadow-inner">
                    <Workflow className="w-10 h-10 text-blue-600" />
                  </div>
                  <h4 className="text-2xl font-bold text-gray-900 mb-3">Editor Visual EZFlow</h4>
                  <p className="text-gray-600 mb-8">
                    Construa fluxos complexos arrastando e soltando blocos.
                    Configure respostas, condições e integrações em segundos.
                  </p>
                  <button
                    onClick={() => handleOpenEditor()}
                    className="px-8 py-3 bg-brand-primary text-white rounded-xl hover:bg-opacity-90 shadow-lg hover:shadow-xl transition-all font-medium text-lg flex items-center justify-center mx-auto space-x-2"
                  >
                    <Plus className="w-5 h-5" />
                    <span>Começar a Construir</span>
                  </button>
                </div>
              </div>

              {/* Mock Nodes for Visual Interest */}
              <div className="absolute top-20 right-20 w-48 bg-white rounded-lg shadow-lg border border-gray-200 p-3 opacity-60 transform rotate-3">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-8 h-8 bg-purple-100 rounded flex items-center justify-center"><Play className="w-4 h-4 text-purple-600" /></div>
                  <span className="font-medium text-sm">Início</span>
                </div>
                <div className="h-2 bg-gray-100 rounded w-3/4"></div>
              </div>
              <div className="absolute bottom-20 left-20 w-48 bg-white rounded-lg shadow-lg border border-gray-200 p-3 opacity-60 transform -rotate-3">
                <div className="flex items-center space-x-2 mb-2">
                  <div className="w-8 h-8 bg-blue-100 rounded flex items-center justify-center"><MessageSquare className="w-4 h-4 text-blue-600" /></div>
                  <span className="font-medium text-sm">Mensagem</span>
                </div>
                <div className="h-2 bg-gray-100 rounded w-full mb-1"></div>
                <div className="h-2 bg-gray-100 rounded w-1/2"></div>
              </div>
            </div>
          ) : (
            <FlowEditor
              flowId={currentFlow?.id}
              flowName={currentFlow?.name || 'Novo Fluxo'}
              onSave={handleSaveFlow}
              onClose={() => setShowEditor(false)}
            />
          )}
        </div>

        {/* Recursos do Editor */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { icon: Layout, title: 'Interface Intuitiva', desc: 'Drag & drop fluido e responsivo' },
            { icon: Settings, title: 'Configuração Avançada', desc: 'Controle total sobre cada nó' },
            { icon: CheckCircle, title: 'Validação em Tempo Real', desc: 'Previna erros antes de publicar' },
            { icon: GitBranch, title: 'Versionamento', desc: 'Histórico completo de alterações' }
          ].map((feature, index) => (
            <div key={index} className="bg-white p-6 rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                <feature.icon className="w-6 h-6 text-blue-600" />
              </div>
              <h5 className="font-semibold text-gray-900 mb-1">{feature.title}</h5>
              <p className="text-sm text-gray-600">{feature.desc}</p>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const FlowTemplates = () => {
    const categories = [
      { id: 'all', label: 'Todos' },
      { id: 'support', label: 'Suporte' },
      { id: 'sales', label: 'Vendas' },
      { id: 'utilities', label: 'Utilitários' }
    ];
    const [activeCategory, setActiveCategory] = useState('all');

    const templates = [
      { name: 'Atendimento Básico', description: 'Fluxo padrão de atendimento', icon: MessageSquare, category: 'support' },
      { name: 'Coleta de Dados', description: 'Formulário para capturar informações', icon: FileText, category: 'utilities' },
      { name: 'Suporte Técnico', description: 'Diagnóstico de problemas', icon: Settings, category: 'support' },
      { name: 'Vendas', description: 'Processo de vendas', icon: TrendingUp, category: 'sales' },
      { name: 'Feedback', description: 'Coleta de feedback', icon: Target, category: 'utilities' }, // Target needs import if not present, assuming it is or will use star
      { name: 'Escalação', description: 'Transferência para humanos', icon: User, category: 'support' }
    ];

    const filteredTemplates = activeCategory === 'all'
      ? templates
      : templates.filter(t => t.category === activeCategory);

    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-2 overflow-x-auto pb-2">
          {categories.map(cat => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(cat.id)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.id
                ? 'bg-brand-primary text-white'
                : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50'
                }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6">
          {filteredTemplates.map((template, index) => (
            <div key={index} className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all cursor-pointer group">
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center group-hover:bg-brand-primary group-hover:text-white transition-colors">
                  <template.icon className="w-6 h-6 text-blue-600 group-hover:text-white" />
                </div>
                <span className="px-2 py-1 bg-gray-100 text-gray-600 text-xs rounded-full uppercase font-medium">
                  {template.category}
                </span>
              </div>
              <h4 className="text-lg font-bold text-gray-900 mb-2">{template.name}</h4>
              <p className="text-sm text-gray-600 mb-6">{template.description}</p>
              <button className="w-full py-2 bg-gray-50 text-gray-700 rounded-lg hover:bg-gray-100 font-medium text-sm transition-colors border border-gray-200 group-hover:border-brand-primary group-hover:text-brand-primary">
                Usar Template
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const FlowAnalytics = () => {
    const data = [
      { name: 'Seg', execucoes: 145, sucesso: 130 },
      { name: 'Ter', execucoes: 230, sucesso: 210 },
      { name: 'Qua', execucoes: 180, sucesso: 160 },
      { name: 'Qui', execucoes: 290, sucesso: 270 },
      { name: 'Sex', execucoes: 200, sucesso: 185 },
      { name: 'Sáb', execucoes: 120, sucesso: 110 },
      { name: 'Dom', execucoes: 90, sucesso: 85 },
    ];

    const pieData = [
      { name: 'Concluído', value: 850, color: '#10B981' },
      { name: 'Abandono', value: 120, color: '#F59E0B' },
      { name: 'Erro', value: 30, color: '#EF4444' },
    ];

    return (
      <div className="space-y-6">
        {/* KPI Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-6">
          {[
            { label: 'Total de Fluxos', value: '12', icon: Workflow, color: 'text-blue-600', bg: 'bg-blue-50' },
            { label: 'Fluxos Ativos', value: '8', icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-50' },
            { label: 'Execuções Hoje', value: '156', icon: Play, color: 'text-purple-600', bg: 'bg-purple-50' },
            { label: 'Taxa de Sucesso', value: '94%', icon: TrendingUp, color: 'text-orange-600', bg: 'bg-orange-50' }
          ].map((stat, index) => (
            <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                  <p className="text-2xl font-bold text-gray-900 mt-1">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-lg ${stat.bg}`}>
                  <stat.icon className={`w-6 h-6 ${stat.color}`} />
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Execuções Chart */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Execuções por Dia</h3>
            <div className="h-96">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={data}>
                  <defs>
                    <linearGradient id="colorExec" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Area type="monotone" dataKey="execucoes" stroke="#3B82F6" fillOpacity={1} fill="url(#colorExec)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Distribution */}
          <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
            <h3 className="text-lg font-bold text-gray-900 mb-6">Distribuição de Status</h3>
            <div className="h-96 flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={100}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
              <div className="space-y-3 ml-6">
                {pieData.map((item, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                    <span className="text-sm text-gray-600">{item.name} ({Math.round(item.value / 10)}%)</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-background min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Fluxos</h1>
            <p className="text-gray-600 mt-1">Editor visual EZFlow para criação e gestão de fluxos conversacionais</p>
          </div>
          <div className="flex items-center space-x-3">
            <label className="flex items-center space-x-2 px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 cursor-pointer">
              <Upload className="w-4 h-4" />
              <span>Importar</span>
              <input type="file" className="hidden" accept=".json,.ezflow" onChange={handleImportFlow} />
            </label>
            <button
              onClick={handleCreateFlow}
              className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 flex items-center space-x-2"
            >
              <Plus className="w-5 h-5" />
              <span>Novo Fluxo</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="mb-6">
        <nav className="flex space-x-8">
          {[
            { id: 'list', label: 'Lista de Fluxos', icon: FileText },
            { id: 'builder', label: 'Editor Visual', icon: Workflow },
            { id: 'templates', label: 'Templates', icon: GitBranch },
            { id: 'analytics', label: 'Analytics', icon: TrendingUp }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as 'list' | 'builder' | 'templates' | 'analytics')}
              className={`flex items-center space-x-2 pb-2 border-b-2 transition-colors ${activeTab === tab.id
                ? 'border-brand-primary text-brand-primary'
                : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
            >
              <tab.icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      {activeTab === 'list' && (
        <div className="space-y-6">
          {/* Loading State */}
          {loading && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-12 text-center">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto mb-4"></div>
              <p className="text-gray-600">Carregando fluxos...</p>
            </div>
          )}

          {/* Error State */}
          {error && !loading && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-6 flex items-start space-x-3">
              <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
              <div>
                <h3 className="font-semibold text-red-900">Erro ao carregar fluxos</h3>
                <p className="text-red-700 text-sm mt-1">{error}</p>
                <button
                  onClick={loadFlows}
                  className="mt-3 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm"
                >
                  Tentar Novamente
                </button>
              </div>
            </div>
          )}

          {/* Flows List */}
          {!loading && !error && (
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
              {/* List Filters */}
              <div className="p-4 border-b border-gray-200 bg-gray-50/50">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  <div className="flex items-center space-x-4 flex-1">
                    <div className="relative flex-1 max-w-md">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                      <input
                        type="text"
                        placeholder="Buscar fluxos..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-shadow"
                      />
                    </div>
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent bg-white"
                    >
                      <option value="Todos">Todos os Status</option>
                      <option value="active">Ativos</option>
                      <option value="draft">Rascunhos</option>
                      <option value="inactive">Inativos</option>
                    </select>
                  </div>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <span>{filteredFlows.length} fluxos encontrados</span>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nome
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Status
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Nós
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Criado por
                      </th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Modificado
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Ações
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {filteredFlows.map((flow) => (
                      <tr key={flow.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div>
                            <div className="text-sm font-medium text-gray-900">{flow.name}</div>
                            <div className="text-sm text-gray-500">{flow.description}</div>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          {getStatusBadge(flow.status)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {flow.nodeCount} nós
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <User className="w-4 h-4 mr-2 text-gray-400" />
                            {flow.created_by || 'Sistema'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          <div className="flex items-center">
                            <Clock className="w-4 h-4 mr-2 text-gray-400" />
                            {flow.lastModified}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <div className="flex items-center justify-end space-x-2">
                            <button
                              onClick={() => handleEditFlow(flow)}
                              className="text-blue-600 hover:text-blue-800"
                              title="Editar"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleExportFlow(flow)}
                              className="text-green-600 hover:text-green-800"
                              title="Exportar"
                            >
                              <Download className="w-4 h-4" />
                            </button>
                            <button
                              className="text-purple-600 hover:text-purple-800"
                              title="Executar"
                            >
                              <Play className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteFlow(flow.id)}
                              className="text-red-600 hover:text-red-800"
                              title="Excluir"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === 'builder' && <FlowBuilder />}
      {activeTab === 'templates' && <FlowTemplates />}
      {activeTab === 'analytics' && <FlowAnalytics />}

      {/* Node Types Panel (only in builder mode) */}
      {
        activeTab === 'builder' && (
          <div className="fixed right-4 top-20 w-64 bg-white rounded-xl shadow-lg border border-gray-200 p-4 z-40">
            <h4 className="font-semibold text-gray-900 mb-4">Blocos Disponíveis</h4>
            <div className="space-y-2">
              {nodeTypes.map((node) => (
                <div
                  key={node.type}
                  className={`p-3 rounded-lg ${node.color} cursor-move hover:shadow-md transition-shadow`}
                  draggable
                >
                  <div className="flex items-center space-x-2">
                    <span className="text-sm font-medium">{node.name}</span>
                  </div>
                  <p className="text-xs mt-1 opacity-75">{node.description}</p>
                </div>
              ))}
            </div>
          </div>
        )
      }
    </div >
  );
};

export default Fluxos;