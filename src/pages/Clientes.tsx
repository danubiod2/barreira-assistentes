import React, { useState } from 'react';
import {
  Plus,
  Search,
  Filter,
  MoreHorizontal,
  Mail,
  Phone,
  Calendar,
  FileText,
  TrendingUp,
  AlertCircle,
  CheckCircle,
  Edit,
  Trash2,
  Eye,
  Users,
  Building2,
  DollarSign,
  Clock
} from 'lucide-react';

interface Cliente {
  id: string;
  nome: string;
  empresa: string;
  email: string;
  telefone: string;
  cnpj: string;
  status: 'Ativo' | 'Inativo' | 'Prospecto';
  regime: 'Simples' | 'Lucro Presumido' | 'Lucro Real';
  ultimoContato: string;
  proximaReuniao: string;
  valorContrato: number;
  pendencias: number;
  score: number;
  avatarUrl?: string;
}

const Clientes = () => {
  const [clientes, setClientes] = useState<Cliente[]>([
    {
      id: '1',
      nome: 'João Silva',
      empresa: 'TechSoluções Ltda',
      email: 'joao@techsolucoes.com',
      telefone: '(11) 98765-4321',
      cnpj: '12.345.678/0001-90',
      status: 'Ativo',
      regime: 'Lucro Real',
      ultimoContato: '2025-11-04',
      proximaReuniao: '2025-11-08',
      valorContrato: 2500,
      pendencias: 0,
      score: 95
    },
    {
      id: '2',
      nome: 'Maria Santos',
      empresa: 'Comércio ABC ME',
      email: 'maria@comercioabc.com',
      telefone: '(11) 91234-5678',
      cnpj: '98.765.432/0001-10',
      status: 'Ativo',
      regime: 'Simples',
      ultimoContato: '2025-11-02',
      proximaReuniao: '2025-11-12',
      valorContrato: 800,
      pendencias: 1,
      score: 78
    },
    {
      id: '3',
      nome: 'Carlos Oliveira',
      empresa: 'Consultoria XYZ SA',
      email: 'carlos@consultoriaxyz.com',
      telefone: '(11) 98765-1234',
      cnpj: '11.222.333/0001-44',
      status: 'Prospecto',
      regime: 'Lucro Presumido',
      ultimoContato: '2025-11-01',
      proximaReuniao: '2025-11-10',
      valorContrato: 0,
      pendencias: 0,
      score: 65
    },
    {
      id: '4',
      nome: 'Ana Costa',
      empresa: 'Indústria Beta',
      email: 'ana@industriabeta.com',
      telefone: '(11) 97654-3210',
      cnpj: '44.555.666/0001-77',
      status: 'Ativo',
      regime: 'Lucro Real',
      ultimoContato: '2025-11-03',
      proximaReuniao: '2025-11-15',
      valorContrato: 4500,
      pendencias: 2,
      score: 88
    }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('Todos');
  const [selectedCliente, setSelectedCliente] = useState<Cliente | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [modalMode, setModalMode] = useState<'view' | 'edit' | 'add'>('view');

  const filteredClientes = clientes.filter(cliente => {
    const matchesSearch = cliente.nome.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.empresa.toLowerCase().includes(searchTerm.toLowerCase()) ||
      cliente.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesFilter = filterStatus === 'Todos' || cliente.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const getStatusStyles = (status: string) => {
    switch (status) {
      case 'Ativo':
        return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'Inativo':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      case 'Prospecto':
        return 'bg-blue-100 text-blue-700 border-blue-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-emerald-600';
    if (score >= 70) return 'text-amber-600';
    return 'text-red-600';
  };

  const openModal = (cliente: Cliente | null, mode: 'view' | 'edit' | 'add') => {
    setSelectedCliente(cliente);
    setModalMode(mode);
    setShowModal(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Tem certeza que deseja excluir este cliente?')) {
      setClientes(clientes.filter(c => c.id !== id));
    }
  };

  const ClienteModal = () => {
    const [formData, setFormData] = useState(selectedCliente || {
      nome: '',
      empresa: '',
      email: '',
      telefone: '',
      cnpj: '',
      status: 'Prospecto',
      regime: 'Simples'
    });

    const handleSave = () => {
      if (modalMode === 'add') {
        const newCliente: Cliente = {
          ...formData as Cliente,
          id: Math.random().toString(36).substr(2, 9),
          ultimoContato: new Date().toISOString().split('T')[0],
          pendencias: 0,
          score: 50,
          valorContrato: 0
        };
        setClientes([...clientes, newCliente]);
      } else if (modalMode === 'edit' && selectedCliente) {
        setClientes(clientes.map(c => c.id === selectedCliente.id ? { ...c, ...formData } as Cliente : c));
      }
      setShowModal(false);
    };

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 backdrop-blur-sm">
        <div className="bg-white rounded-xl shadow-2xl w-full max-w-2xl mx-4 max-h-[90vh] overflow-y-auto transform transition-all">
          <div className="p-6 border-b border-gray-100">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-gray-900">
                {modalMode === 'add' ? 'Novo Cliente' :
                  modalMode === 'edit' ? 'Editar Cliente' : 'Detalhes do Cliente'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
                <div className="p-2 hover:bg-gray-100 rounded-full">✕</div>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-6">
            {modalMode === 'view' && selectedCliente ? (
              <div className="space-y-6">
                <div className="flex items-center space-x-4 mb-6">
                  <div className="w-16 h-16 bg-brand-primary rounded-full flex items-center justify-center text-white text-2xl font-bold shadow-lg">
                    {selectedCliente.nome.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900">{selectedCliente.nome}</h3>
                    <p className="text-gray-500">{selectedCliente.empresa}</p>
                  </div>
                  <div className="ml-auto">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusStyles(selectedCliente.status)}`}>
                      {selectedCliente.status}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Contato</h4>
                    <div className="flex items-center text-gray-700">
                      <Mail className="w-4 h-4 mr-3 text-gray-400" />
                      {selectedCliente.email}
                    </div>
                    <div className="flex items-center text-gray-700">
                      <Phone className="w-4 h-4 mr-3 text-gray-400" />
                      {selectedCliente.telefone}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">Empresa</h4>
                    <div className="flex items-center text-gray-700">
                      <Building2 className="w-4 h-4 mr-3 text-gray-400" />
                      {selectedCliente.cnpj}
                    </div>
                  </div>
                </div>

                <div className="pt-6 border-t border-gray-100">
                  <h4 className="text-sm font-semibold text-gray-500 uppercase tracking-wider mb-4">Performance</h4>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className="text-2xl font-bold text-red-600">{selectedCliente.pendencias}</p>
                      <p className="text-xs text-gray-500 mt-1">Pendências</p>
                    </div>
                    <div className="bg-gray-50 p-4 rounded-lg text-center">
                      <p className={`text-2xl font-bold ${getScoreColor(selectedCliente.score)}`}>
                        {selectedCliente.score}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">Score</p>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-6">
                <div className="col-span-2">
                  <label className="block text-sm font-medium text-gray-700 mb-1">Nome Completo</label>
                  <input
                    type="text"
                    value={formData.nome}
                    onChange={(e) => setFormData({ ...formData, nome: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent transition-shadow"
                    placeholder="Ex: João Silva"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Empresa</label>
                  <input
                    type="text"
                    value={formData.empresa}
                    onChange={(e) => setFormData({ ...formData, empresa: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">E-mail</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Telefone</label>
                  <input
                    type="text"
                    value={formData.telefone}
                    onChange={(e) => setFormData({ ...formData, telefone: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">CNPJ</label>
                  <input
                    type="text"
                    value={formData.cnpj}
                    onChange={(e) => setFormData({ ...formData, cnpj: e.target.value })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value as Cliente['status'] })}
                    className="w-full border border-gray-300 rounded-lg px-4 py-2 focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                  >
                    <option value="Prospecto">Prospecto</option>
                    <option value="Ativo">Ativo</option>
                    <option value="Inativo">Inativo</option>
                  </select>
                </div>
              </div>
            )}
          </div>

          <div className="p-6 border-t border-gray-100 flex justify-end space-x-3 bg-gray-50 rounded-b-xl">
            <button
              onClick={() => setShowModal(false)}
              className="px-4 py-2 text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium transition-colors"
            >
              Cancelar
            </button>
            {modalMode !== 'view' && (
              <button
                onClick={handleSave}
                className="px-4 py-2 bg-brand-primary text-white rounded-lg hover:bg-opacity-90 font-medium shadow-sm transition-all"
              >
                {modalMode === 'add' ? 'Criar Cliente' : 'Salvar Alterações'}
              </button>
            )}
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
            <h1 className="text-3xl font-bold text-gray-900">Gestão de Clientes</h1>
            <p className="text-gray-600 mt-1">Gerencie sua carteira de clientes e acompanhe métricas</p>
          </div>
          <button
            onClick={() => openModal(null, 'add')}
            className="bg-brand-primary text-white px-4 py-2 rounded-lg hover:bg-opacity-90 flex items-center space-x-2 shadow-sm transition-all"
          >
            <Plus className="w-5 h-5" />
            <span>Novo Cliente</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[
          {
            label: 'Total de Clientes',
            value: clientes.length,
            icon: Users,
            color: 'text-blue-600',
            bg: 'bg-blue-50'
          },
          {
            label: 'Clientes Ativos',
            value: clientes.filter(c => c.status === 'Ativo').length,
            icon: CheckCircle,
            color: 'text-emerald-600',
            bg: 'bg-emerald-50'
          },
          {
            label: 'Prospects',
            value: clientes.filter(c => c.status === 'Prospecto').length,
            icon: TrendingUp,
            color: 'text-amber-600',
            bg: 'bg-amber-50'
          },
          {
            label: 'Pendências',
            value: clientes.reduce((acc, c) => acc + c.pendencias, 0),
            icon: AlertCircle,
            color: 'text-red-600',
            bg: 'bg-red-50'
          }
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">{stat.label}</p>
                <p className={`text-2xl font-bold mt-1 ${stat.color.replace('text-', 'text-gray-900')}`}>{stat.value}</p>
              </div>
              <div className={`p-3 rounded-xl ${stat.bg}`}>
                <stat.icon className={`w-6 h-6 ${stat.color}`} />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div className="flex items-center space-x-4 flex-1">
            <div className="relative flex-1 max-w-md">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <input
                type="text"
                placeholder="Buscar por nome, empresa ou email..."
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
              <option value="Ativo">Ativos</option>
              <option value="Inativo">Inativos</option>
              <option value="Prospecto">Prospects</option>
            </select>
          </div>
          <button className="flex items-center space-x-2 text-gray-600 hover:text-gray-900 px-4 py-2 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" />
            <span>Filtros</span>
          </button>
        </div>
      </div>

      {/* Enhanced Table */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Cliente</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Empresa</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Status</th>
                <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase tracking-wider">Último Contato</th>
                <th className="px-6 py-4 text-right text-xs font-semibold text-gray-500 uppercase tracking-wider">Ações</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredClientes.map((cliente) => (
                <tr key={cliente.id} className="hover:bg-gray-50 transition-colors group">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10">
                        <div className="h-10 w-10 rounded-full bg-brand-primary/10 flex items-center justify-center text-brand-primary font-bold">
                          {cliente.nome.charAt(0)}
                        </div>
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900">{cliente.nome}</div>
                        <div className="text-sm text-gray-500 flex items-center mt-0.5">
                          <Mail className="w-3 h-3 mr-1" />
                          {cliente.email}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900 font-medium">{cliente.empresa}</div>
                    <div className="text-xs text-gray-500 mt-0.5">{cliente.cnpj}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusStyles(cliente.status)}`}>
                      <div className={`w-1.5 h-1.5 rounded-full mr-1.5 ${cliente.status === 'Ativo' ? 'bg-emerald-500' :
                        cliente.status === 'Prospecto' ? 'bg-blue-500' : 'bg-gray-500'
                        }`}></div>
                      {cliente.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center text-sm text-gray-500">
                      <Clock className="w-4 h-4 mr-2 text-gray-400" />
                      {new Date(cliente.ultimoContato).toLocaleDateString('pt-BR')}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex items-center justify-end space-x-2">
                      <button
                        onClick={() => openModal(cliente, 'view')}
                        className="p-1 text-gray-400 hover:text-brand-primary transition-colors"
                        title="Visualizar"
                      >
                        <Eye className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => openModal(cliente, 'edit')}
                        className="p-1 text-gray-400 hover:text-blue-600 transition-colors"
                        title="Editar"
                      >
                        <Edit className="w-5 h-5" />
                      </button>
                      <button
                        onClick={() => handleDelete(cliente.id)}
                        className="p-1 text-gray-400 hover:text-red-600 transition-colors"
                        title="Excluir"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Empty State */}
        {filteredClientes.length === 0 && (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="w-8 h-8 text-gray-400" />
            </div>
            <h3 className="text-lg font-medium text-gray-900">Nenhum cliente encontrado</h3>
            <p className="text-gray-500 mt-1">Tente ajustar seus filtros ou busca.</p>
          </div>
        )}
      </div>

      {showModal && <ClienteModal />}
    </div>
  );
};

export default Clientes;