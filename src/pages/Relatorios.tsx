import React, { useState } from 'react';
import {
  FileText,
  Download,
  Calendar,
  Filter,
  BarChart3,
  TrendingUp,
  DollarSign,
  Users,
  Search,
  FileSpreadsheet,
  Printer,
  Eye
} from 'lucide-react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const Relatorios = () => {
  const [relatorioSelecionado, setRelatorioSelecionado] = useState('dre');
  const [periodo, setPeriodo] = useState('2025-11');
  const [visualizacao, setVisualizacao] = useState<'resumo' | 'detalhado'>('resumo');

  const relatorios = [
    {
      id: 'dre',
      nome: 'Demonstração do Resultado do Exercício (DRE)',
      descricao: 'Receitas, despesas e resultado do período',
      icon: TrendingUp,
      cor: 'text-green-600'
    },
    {
      id: 'balancete',
      nome: 'Balancete de Verificação',
      descricao: 'Saldos de contas contábeis',
      icon: BarChart3,
      cor: 'text-blue-600'
    },
    {
      id: 'fluxo-caixa',
      nome: 'Fluxo de Caixa',
      descricao: 'Entradas e saídas de recursos',
      icon: DollarSign,
      cor: 'text-yellow-600'
    },
    {
      id: 'livro-caixa',
      nome: 'Livro Caixa',
      descricao: 'Registro detalhado de movimentações',
      icon: FileText,
      cor: 'text-purple-600'
    }
  ];

  // Mock data for DRE
  const dreData = {
    receitaBruta: 950000,
    deducoes: 102500,
    receitaLiquida: 847500,
    custos: 380000,
    despesasOperacionais: 200000,
    despesasFinanceiras: 50000,
    lucroLiquido: 267500
  };

  // Chart data for revenue evolution
  const receitaEvolution = [
    { mes: 'Jun', receita: 720000, despesa: 520000 },
    { mes: 'Jul', receita: 780000, despesa: 550000 },
    { mes: 'Ago', receita: 810000, despesa: 560000 },
    { mes: 'Set', receita: 795000, despesa: 545000 },
    { mes: 'Out', receita: 825000, despesa: 570000 },
    { mes: 'Nov', receita: 847500, despesa: 580000 },
  ];

  // Pie chart data for expense distribution
  const despesasDistribution = [
    { name: 'Custos Operacionais', value: 380000, color: '#3B82F6' },
    { name: 'Despesas Administrativas', value: 120000, color: '#10B981' },
    { name: 'Despesas Comerciais', value: 80000, color: '#F59E0B' },
    { name: 'Despesas Financeiras', value: 50000, color: '#EF4444' },
  ];

  const handleExport = (format: 'pdf' | 'excel') => {
    alert(`Exportando relatório em formato ${format.toUpperCase()}...`);
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL'
    }).format(value);
  };

  return (
    <div className="p-4 md:p-6 lg:p-8 bg-background min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Relatórios Contábeis</h1>
        <p className="text-gray-600 mt-1">Geração de relatórios financeiros e contábeis com análises detalhadas</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 space-y-6">
          {/* Configuration Panel */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
              <h2 className="text-lg font-semibold text-gray-900">Configuração do Relatório</h2>
              <div className="flex flex-wrap items-center gap-3">
                <select
                  value={periodo}
                  onChange={(e) => setPeriodo(e.target.value)}
                  className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-brand-primary focus:border-transparent"
                >
                  <option value="2025-11">Novembro 2025</option>
                  <option value="2025-10">Outubro 2025</option>
                  <option value="2025-09">Setembro 2025</option>
                  <option value="2025-08">Agosto 2025</option>
                  <option value="2025-07">Julho 2025</option>
                  <option value="2025-06">Junho 2025</option>
                </select>
                <div className="flex items-center gap-2 border border-gray-300 rounded-lg p-1">
                  <button
                    onClick={() => setVisualizacao('resumo')}
                    className={`px-3 py-1 rounded text-sm transition-colors ${visualizacao === 'resumo' ? 'bg-brand-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    Resumo
                  </button>
                  <button
                    onClick={() => setVisualizacao('detalhado')}
                    className={`px-3 py-1 rounded text-sm transition-colors ${visualizacao === 'detalhado' ? 'bg-brand-primary text-white' : 'text-gray-600 hover:bg-gray-100'
                      }`}
                  >
                    Detalhado
                  </button>
                </div>
                <button
                  onClick={() => handleExport('pdf')}
                  className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center space-x-2 text-sm shadow-sm transition-colors"
                >
                  <Download className="w-4 h-4" />
                  <span>PDF</span>
                </button>
                <button
                  onClick={() => handleExport('excel')}
                  className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center space-x-2 text-sm shadow-sm transition-colors"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Excel</span>
                </button>
              </div>
            </div>

            {/* DRE Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 mb-6">
              <div className="bg-green-50 rounded-lg p-4 border border-green-200">
                <p className="text-sm text-green-700 font-medium mb-1">Receita Líquida</p>
                <p className="text-2xl font-bold text-green-600">{formatCurrency(dreData.receitaLiquida)}</p>
                <p className="text-xs text-green-600 mt-1">+12.5% vs mês anterior</p>
              </div>
              <div className="bg-red-50 rounded-lg p-4 border border-red-200">
                <p className="text-sm text-red-700 font-medium mb-1">Despesas Totais</p>
                <p className="text-2xl font-bold text-red-600">{formatCurrency(dreData.custos + dreData.despesasOperacionais + dreData.despesasFinanceiras)}</p>
                <p className="text-xs text-red-600 mt-1">+8.3% vs mês anterior</p>
              </div>
              <div className="bg-blue-50 rounded-lg p-4 border border-blue-200">
                <p className="text-sm text-blue-700 font-medium mb-1">Lucro Líquido</p>
                <p className="text-2xl font-bold text-blue-600">{formatCurrency(dreData.lucroLiquido)}</p>
                <p className="text-xs text-blue-600 mt-1">+18.2% vs mês anterior</p>
              </div>
            </div>

            {/* Charts */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Revenue Evolution Chart */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Evolução Receita vs Despesa</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={receitaEvolution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="mes" />
                    <YAxis />
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                    <Legend />
                    <Line type="monotone" dataKey="receita" stroke="#10B981" strokeWidth={2} name="Receita" />
                    <Line type="monotone" dataKey="despesa" stroke="#EF4444" strokeWidth={2} name="Despesa" />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              {/* Expense Distribution Pie Chart */}
              <div className="bg-gray-50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Distribuição de Despesas</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={despesasDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {despesasDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(value) => formatCurrency(Number(value))} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Detailed DRE Table */}
            {visualizacao === 'detalhado' && (
              <div className="mt-6 border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">DRE Detalhada - Novembro 2025</h3>
                <div className="space-y-2">
                  <div className="flex justify-between py-2 border-b border-gray-200">
                    <span className="font-medium text-gray-700">Receita Bruta</span>
                    <span className="font-semibold text-gray-900">{formatCurrency(dreData.receitaBruta)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 pl-4">
                    <span className="text-gray-600">(-) Deduções e Abatimentos</span>
                    <span className="text-red-600">({formatCurrency(dreData.deducoes)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 bg-green-50">
                    <span className="font-semibold text-gray-900">(=) Receita Líquida</span>
                    <span className="font-bold text-green-600">{formatCurrency(dreData.receitaLiquida)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 pl-4">
                    <span className="text-gray-600">(-) Custos Operacionais</span>
                    <span className="text-red-600">({formatCurrency(dreData.custos)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 bg-blue-50">
                    <span className="font-semibold text-gray-900">(=) Lucro Bruto</span>
                    <span className="font-bold text-blue-600">{formatCurrency(dreData.receitaLiquida - dreData.custos)}</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 pl-4">
                    <span className="text-gray-600">(-) Despesas Operacionais</span>
                    <span className="text-red-600">({formatCurrency(dreData.despesasOperacionais)})</span>
                  </div>
                  <div className="flex justify-between py-2 border-b border-gray-200 pl-4">
                    <span className="text-gray-600">(-) Despesas Financeiras</span>
                    <span className="text-red-600">({formatCurrency(dreData.despesasFinanceiras)})</span>
                  </div>
                  <div className="flex justify-between py-3 bg-blue-50 rounded-lg px-4 mt-2">
                    <span className="font-bold text-gray-900 text-lg">(=) Lucro Líquido</span>
                    <span className="font-bold text-blue-600 text-lg">{formatCurrency(dreData.lucroLiquido)}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Report Types */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Tipos de Relatório</h3>
            <div className="space-y-3">
              {relatorios.map(relatorio => {
                const Icon = relatorio.icon;
                return (
                  <div
                    key={relatorio.id}
                    onClick={() => setRelatorioSelecionado(relatorio.id)}
                    className={`p-3 rounded-lg cursor-pointer transition-all ${relatorioSelecionado === relatorio.id
                        ? 'bg-brand-primary text-white shadow-md'
                        : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                  >
                    <div className="flex items-center space-x-3">
                      <Icon className={`w-5 h-5 ${relatorioSelecionado === relatorio.id ? 'text-white' : relatorio.cor}`} />
                      <div>
                        <p className="font-medium text-sm">{relatorio.nome}</p>
                        <p className={`text-xs ${relatorioSelecionado === relatorio.id ? 'text-white opacity-90' : 'text-gray-600'}`}>
                          {relatorio.descricao}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Recent Reports */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">Relatórios Recentes</h3>
            <div className="space-y-3">
              {[
                { nome: 'DRE - Out 2025', data: '01/11/2025', icon: TrendingUp },
                { nome: 'Balancete - Out 2025', data: '31/10/2025', icon: BarChart3 },
                { nome: 'Fluxo Caixa - Set 2025', data: '30/09/2025', icon: DollarSign },
              ].map((relatorio, index) => {
                const Icon = relatorio.icon;
                return (
                  <div key={index} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg transition-colors cursor-pointer">
                    <div className="flex items-center space-x-3">
                      <Icon className="w-4 h-4 text-gray-400" />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{relatorio.nome}</p>
                        <p className="text-xs text-gray-500">Gerado em {relatorio.data}</p>
                      </div>
                    </div>
                    <Eye className="w-4 h-4 text-gray-400 hover:text-brand-primary" />
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Relatorios;