import React, { useState } from 'react';
import {
  Calendar,
  Bell,
  AlertTriangle,
  CheckCircle,
  Clock,
  Plus,
  Filter,
  Search,
  Download,
  Settings,
  ChevronRight,
  FilterX,
  File
} from 'lucide-react';

interface Lembrete {
  id: string;
  tipo: string;
  descricao: string;
  prazo: string;
  status: 'Em dia' | 'Atenção' | 'Atrasado' | 'Concluído';
  urgencia: 'Baixa' | 'Média' | 'Alta' | 'Crítica';
  cliente: string;
  responsavel: string;
  observacoes: string;
  anexos: string[];
  historico: string[];
}

const Lembretes = () => {
  const [lembretes] = useState<Lembrete[]>([
    {
      id: '1',
      tipo: 'DARF/DARE',
      descricao: 'Imposto de Renda Pessoa Física - novembro 2025',
      prazo: '2025-11-20',
      status: 'Em dia',
      urgencia: 'Baixa',
      cliente: 'João Silva - TechSoluções',
      responsavel: 'Maria Santos',
      observacoes: 'Documentação completa anexada',
      anexos: ['calculo-darf.pdf', 'comprovantes.pdf'],
      historico: ['Revisado em 05/11/2025', 'Documentação anexada em 03/11/2025']
    },
    {
      id: '2',
      tipo: 'DAS (Simples)',
      descricao: 'Declaração Anual Simples Nacional - referência novembro',
      prazo: '2025-11-10',
      status: 'Atenção',
      urgencia: 'Média',
      cliente: 'Comércio ABC ME',
      responsavel: 'Carlos Oliveira',
      observacoes: 'Pendência de documento da receita bruta',
      anexos: ['receita-outubro.xlsx'],
      historico: ['Lembrete enviado em 07/11/2025', 'Aguardando documentação']
    },
    {
      id: '3',
      tipo: 'DCTFWeb',
      descricao: 'Declaração de Débitos e Créditos Tributários Federais',
      prazo: '2025-11-15',
      status: 'Atenção',
      urgencia: 'Média',
      cliente: 'Indústria Beta',
      responsavel: 'Ana Costa',
      observacoes: 'Aguardando dados do eSocial',
      anexos: ['folha-outubro.xlsx'],
      historico: ['Pendente de dados do RH', 'Contato com responsável em 06/11/2025']
    },
    {
      id: '4',
      tipo: 'EFD-Reinf',
      descricao: 'Escrituração Fiscal Digital de Retenções',
      prazo: '2025-11-12',
      status: 'Atrasado',
      urgencia: 'Alta',
      cliente: 'Consultoria XYZ SA',
      responsavel: 'João Silva',
      observacoes: 'URGENTE - Prazo vencendo hoje',
      anexos: ['retencoes-outubro.txt'],
      historico: ['ALERTA - Prazo vencido', 'Múltiplos contatos realizados']
    },
    {
      id: '5',
      tipo: 'SPED Fiscal',
      descricao: 'EFD-ICMS/IPI - bloco K',
      prazo: '2025-11-18',
      status: 'Em dia',
      urgencia: 'Baixa',
      cliente: 'TechSoluções Ltda',
      responsavel: 'Maria Santos',
      observacoes: 'Todos os documentos recebidos',
      anexos: ['livro-inventario.pdf', 'mapa-fiscal.xlsx'],
      historico: ['Concluído em 04/11/2025', 'Validação realizada']
    },
    {
      id: '6',
      tipo: 'e-CAC',
      descricao: 'Verificação de pendências no portal',
      prazo: '2025-11-25',
      status: 'Em dia',
      urgencia: 'Baixa',
      cliente: 'Todos os clientes',
      responsavel: 'Sistema Automático',
      observacoes: 'Verificação automática mensal',
      anexos: ['relatorio-pendencias.pdf'],
      historico: ['Verificação automática realizada em 01/11/2025']
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [filterUrgencia, setFilterUrgencia] = useState<string>('Todos');
  const [selectedLembrete, setSelectedLembrete] = useState<Lembrete | null>(null);
  const [showModal, setShowModal] = useState(false);

  const filteredLembretes = lembretes.filter(lembrete => {
    const matchesSearch = lembrete.tipo.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lembrete.descricao.toLowerCase().includes(searchTerm.toLowerCase()) ||
      lembrete.cliente.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'Todos' || lembrete.status === filterStatus;
    const matchesUrgencia = filterUrgencia === 'Todos' || lembrete.urgencia === filterUrgencia;
    return matchesSearch && matchesStatus && matchesUrgencia;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Concluído': return 'bg-green-100 text-green-800';
      case 'Em dia': return 'bg-blue-100 text-blue-800';
      case 'Atenção': return 'bg-yellow-100 text-yellow-800';
      case 'Atrasado': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getUrgenciaColor = (urgencia: string) => {
    switch (urgencia) {
      case 'Crítica': return 'bg-red-100 text-red-800 border-red-200';
      case 'Alta': return 'bg-orange-100 text-orange-800 border-orange-200';
      case 'Média': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Baixa': return 'bg-green-100 text-green-800 border-green-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDaysUntilDeadline = (prazo: string) => {
    const today = new Date();
    const deadline = new Date(prazo);
    const diffTime = deadline.getTime() - today.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Concluído': return <CheckCircle className="w-5 h-5 text-green-600" />;
      case 'Em dia': return <CheckCircle className="w-5 h-5 text-blue-600" />;
      case 'Atenção': return <Clock className="w-5 h-5 text-yellow-600" />;
      case 'Atrasado': return <AlertTriangle className="w-5 h-5 text-red-600" />;
      default: return <Clock className="w-5 h-5 text-gray-600" />;
    }
  };

  const openModal = (lembrete: Lembrete | null) => {
    setSelectedLembrete(lembrete);
    setShowModal(true);
  };

  const statusCounts = {
    'Concluído': lembretes.filter(l => l.status === 'Concluído').length,
    'Em dia': lembretes.filter(l => l.status === 'Em dia').length,
    'Atenção': lembretes.filter(l => l.status === 'Atenção').length,
    'Atrasado': lembretes.filter(l => l.status === 'Atrasado').length,
  };

  const urgenciaCounts = {
    'Crítica': lembretes.filter(l => l.urgencia === 'Crítica').length,
    'Alta': lembretes.filter(l => l.urgencia === 'Alta').length,
    'Média': lembretes.filter(l => l.urgencia === 'Média').length,
    'Baixa': lembretes.filter(l => l.urgencia === 'Baixa').length,
  };

  const LembreteModal = () => {
    if (!selectedLembrete) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-3xl mx-4 max-h-[90vh] overflow-y-auto">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-semibold text-gray-900">Detalhes do Lembrete</h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700">Tipo</label>
                <p className="mt-1 text-sm text-gray-900">{selectedLembrete.tipo}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Prazo</label>
                <p className="mt-1 text-sm text-gray-900">
                  {new Date(selectedLembrete.prazo).toLocaleDateString('pt-BR')}
                </p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Status</label>
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(selectedLembrete.status)}`}>
                  {selectedLembrete.status}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Urgência</label>
                <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${getUrgenciaColor(selectedLembrete.urgencia)}`}>
                  {selectedLembrete.urgencia}
                </span>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Cliente</label>
                <p className="mt-1 text-sm text-gray-900">{selectedLembrete.cliente}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">Responsável</label>
                <p className="mt-1 text-sm text-gray-900">{selectedLembrete.responsavel}</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Descrição</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLembrete.descricao}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Observações</label>
              <p className="mt-1 text-sm text-gray-900">{selectedLembrete.observacoes}</p>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Anexos</label>
              <div className="mt-1 space-y-2">
                {selectedLembrete.anexos.map((anexo, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <File className="w-4 h-4 text-gray-400" />
                    <span className="text-sm text-blue-600 hover:underline cursor-pointer">{anexo}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700">Histórico</label>
              <div className="mt-1 space-y-2">
                {selectedLembrete.historico.map((evento, index) => (
                  <div key={index} className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-brand-primary rounded-full"></div>
                    <span className="text-sm text-gray-600">{evento}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="p-6 border-t border-gray-200 flex justify-end space-x-3">
            <button className="px-4 py-2 text-gray-700 bg-gray-100 rounded-lg hover:bg-gray-200">
              Editar
            </button>
            <button className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90">
              Marcar como Concluído
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="p-6 bg-background min-h-screen">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Lembretes e Obrigações Fiscais</h1>
            <p className="text-gray-600 mt-1">Calendário fiscal com alertas automáticos e monitoramento</p>
          </div>
          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download className="w-5 h-5" />
              <span>Exportar</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50">
              <Settings className="w-5 h-5" />
              <span>Configurar</span>
            </button>
            <button className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 flex items-center space-x-2">
              <Plus className="w-5 h-5" />
              <span>Novo Lembrete</span>
            </button>
          </div>
        </div>
      </div>

      {/* Estatísticas */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total de Lembretes</p>
              <p className="text-2xl font-bold text-gray-900">{lembretes.length}</p>
            </div>
            <Bell className="w-8 h-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Em Dia</p>
              <p className="text-2xl font-bold text-green-600">{statusCounts['Em dia']}</p>
            </div>
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Atenção</p>
              <p className="text-2xl font-bold text-yellow-600">{statusCounts['Atenção']}</p>
            </div>
            <Clock className="w-8 h-8 text-yellow-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Atrasados</p>
              <p className="text-2xl font-bold text-red-600">{statusCounts['Atrasado']}</p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Filtros */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-8">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar lembretes..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
              />
            </div>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
            >
              <option value="Todos">Todos os Status</option>
              <option value="Em dia">Em dia</option>
              <option value="Atenção">Atenção</option>
              <option value="Atrasado">Atrasado</option>
              <option value="Concluído">Concluído</option>
            </select>
            <select
              value={filterUrgencia}
              onChange={(e) => setFilterUrgencia(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-brand-primary focus:border-brand-primary"
            >
              <option value="Todos">Todas as Urgências</option>
              <option value="Crítica">Crítica</option>
              <option value="Alta">Alta</option>
              <option value="Média">Média</option>
              <option value="Baixa">Baixa</option>
            </select>
          </div>
          <div className="flex items-center space-x-2">
            <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900">
              <FilterX className="w-5 h-5" />
              <span>Limpar Filtros</span>
            </button>
          </div>
        </div>
      </div>

      {/* Lista de Lembretes */}
      <div className="space-y-4">
        {filteredLembretes.map((lembrete) => {
          const daysUntil = getDaysUntilDeadline(lembrete.prazo);

          return (
            <div key={lembrete.id} className="bg-white rounded-xl shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    {getStatusIcon(lembrete.status)}
                    <div className="flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-semibold text-gray-900">{lembrete.tipo}</h3>
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium border ${getUrgenciaColor(lembrete.urgencia)}`}>
                          {lembrete.urgencia}
                        </span>
                        <span className={`inline-flex px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(lembrete.status)}`}>
                          {lembrete.status}
                        </span>
                      </div>
                      <p className="text-gray-600 mt-1">{lembrete.descricao}</p>
                      <div className="flex items-center space-x-4 mt-2 text-sm text-gray-500">
                        <span className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Prazo: {new Date(lembrete.prazo).toLocaleDateString('pt-BR')}
                            {lembrete.status !== 'Concluído' && (
                              <span className={`ml-2 ${daysUntil < 0 ? 'text-red-600 font-medium' : daysUntil <= 3 ? 'text-orange-600 font-medium' : ''}`}>
                                ({daysUntil < 0 ? `Vencido há ${Math.abs(daysUntil)} dias` : daysUntil === 0 ? 'Vence hoje' : `Vence em ${daysUntil} dias`})
                              </span>
                            )}
                          </span>
                        </span>
                        <span>Cliente: {lembrete.cliente}</span>
                        <span>Responsável: {lembrete.responsavel}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => openModal(lembrete)}
                      className="flex items-center space-x-1 px-3 py-1.5 text-sm text-brand-primary hover:bg-brand-light rounded-lg"
                    >
                      <span>Ver detalhes</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {lembrete.observacoes && (
                  <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-700">{lembrete.observacoes}</p>
                  </div>
                )}

                {lembrete.anexos.length > 0 && (
                  <div className="mt-4">
                    <p className="text-sm text-gray-600 mb-2">Anexos:</p>
                    <div className="flex flex-wrap gap-2">
                      {lembrete.anexos.map((anexo, index) => (
                        <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                          {anexo}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {showModal && <LembreteModal />}
    </div>
  );
};

export default Lembretes;