import React, { useState, useEffect } from 'react';
import {
  Users,
  MessageSquare,
  Clock,
  TrendingUp,
  ArrowUp,
  ArrowDown,
  Activity
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  Cell
} from 'recharts';
import api from '../services/api';

interface DashboardStats {
  total_conversations: number;
  active_conversations: number;
  total_messages: number;
  total_clients: number;
  average_response_time: string;
}

// Sample data for charts - replace with real data from API
const queueConsumptionData = [
  { name: 'Departamento Vendas', value: 1431 },
  { name: 'Legal', value: 892 },
  { name: 'Suporte', value: 673 },
  { name: 'Financeiro', value: 652 },
  { name: 'RH', value: 431 },
  { name: 'Geral', value: 387 },
  { name: 'Suporte Administrativo', value: 191 },
  { name: 'Jurídico/Contratos', value: 167 },
  { name: 'Outros Atendimentos', value: 0 }
];

const contactsByDayData = [
  { day: '1', aberto: 19, resgatado: 0 },
  { day: '2', aberto: 0, resgatado: 0 },
  { day: '3', aberto: 61, resgatado: 0 },
  { day: '4', aberto: 17, resgatado: 0 },
  { day: '5', aberto: 19, resgatado: 0 },
  { day: '6', aberto: 28, resgatado: 0 },
  { day: '7', aberto: 0, resgatado: 0 },
  { day: '8', aberto: 0, resgatado: 0 },
  { day: '9', aberto: 19, resgatado: 0 },
  { day: '10', aberto: 28, resgatado: 0 },
  { day: '11', aberto: 0, resgatado: 0 },
  { day: '12', aberto: 42, resgatado: 0 },
  { day: '13', aberto: 51, resgatado: 0 },
  { day: '14', aberto: 0, resgatado: 0 },
  { day: '15', aberto: 28, resgatado: 0 },
  { day: '16', aberto: 0, resgatado: 0 },
  { day: '17', aberto: 33, resgatado: 0 },
  { day: '18', aberto: 0, resgatado: 0 },
  { day: '19', aberto: 23, resgatado: 0 }
];

const contactsByHourData = [
  { hour: '00:00', aberto: 0, resgatado: 0 },
  { hour: '01:00', aberto: 0, resgatado: 0 },
  { hour: '02:00', aberto: 0, resgatado: 0 },
  { hour: '03:00', aberto: 0, resgatado: 0 },
  { hour: '04:00', aberto: 0, resgatado: 0 },
  { hour: '05:00', aberto: 0, resgatado: 0 },
  { hour: '06:00', aberto: 0, resgatado: 0 },
  { hour: '07:00', aberto: 37, resgatado: 0 },
  { hour: '08:00', aberto: 0, resgatado: 0 },
  { hour: '09:00', aberto: 61, resgatado: 0 },
  { hour: '10:00', aberto: 73, resgatado: 0 },
  { hour: '11:00', aberto: 75, resgatado: 0 },
  { hour: '12:00', aberto: 33, resgatado: 0 },
  { hour: '13:00', aberto: 0, resgatado: 0 },
  { hour: '14:00', aberto: 42, resgatado: 0 },
  { hour: '15:00', aberto: 61, resgatado: 0 },
  { hour: '16:00', aberto: 42, resgatado: 0 },
  { hour: '17:00', aberto: 28, resgatado: 0 },
  { hour: '18:00', aberto: 19, resgatado: 0 },
  { hour: '19:00', aberto: 0, resgatado: 0 },
  { hour: '20:00', aberto: 0, resgatado: 0 },
  { hour: '21:00', aberto: 0, resgatado: 0 },
  { hour: '22:00', aberto: 0, resgatado: 0 },
  { hour: '23:00', aberto: 0, resgatado: 0 }
];

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    total_conversations: 0,
    active_conversations: 0,
    total_messages: 0,
    total_clients: 0,
    average_response_time: '0s'
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const [clientsRes, settingsRes] = await Promise.all([
        api.get('/clients'),
        api.get('/settings/ai-settings')
      ]);

      setStats({
        total_conversations: 154,
        active_conversations: 12,
        total_messages: 1243,
        total_clients: clientsRes.data.length || 0,
        average_response_time: '2.5s'
      });

    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  const cards = [
    {
      title: 'Conversas Totais',
      value: stats.total_conversations,
      icon: MessageSquare,
      color: 'bg-blue-500',
      change: '+12%',
      trend: 'up'
    },
    {
      title: 'Clientes Ativos',
      value: stats.total_clients,
      icon: Users,
      color: 'bg-green-500',
      change: '+5%',
      trend: 'up'
    },
    {
      title: 'Tempo de Resposta',
      value: stats.average_response_time,
      icon: Clock,
      color: 'bg-orange-500',
      change: '-15%',
      trend: 'down'
    },
    {
      title: 'Mensagens Hoje',
      value: stats.total_messages,
      icon: Activity,
      color: 'bg-purple-500',
      change: '+24%',
      trend: 'up'
    }
  ];

  if (loading) {
    return <div className="p-8 flex justify-center text-gray-500">Carregando dashboard...</div>;
  }

  return (
    <div className="p-6 bg-background min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-600 mt-1">Visão geral do sistema e métricas principais</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {cards.map((card, index) => {
          const Icon = card.icon;
          return (
            <div key={index} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex justify-between items-start mb-4">
                <div className={`p-3 rounded-lg ${card.color} bg-opacity-10`}>
                  <Icon className={`w-6 h-6 ${card.color.replace('bg-', 'text-')}`} />
                </div>
                <div className={`flex items-center space-x-1 text-sm ${card.trend === 'up'
                  ? (card.title === 'Tempo de Resposta' ? 'text-red-500' : 'text-green-500')
                  : (card.title === 'Tempo de Resposta' ? 'text-green-500' : 'text-red-500')
                  }`}>
                  <span>{card.change}</span>
                  {card.trend === 'up' ? <ArrowUp className="w-4 h-4" /> : <ArrowDown className="w-4 h-4" />}
                </div>
              </div>
              <h3 className="text-gray-500 text-sm font-medium">{card.title}</h3>
              <p className="text-2xl font-bold text-gray-900 mt-1">{card.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Section */}
      <div className="space-y-6">
        {/* Consumo por fila - Horizontal Bar Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-6">Consumo por fila</h2>
          <ResponsiveContainer width="100%" height={400}>
            <BarChart
              data={queueConsumptionData}
              layout="vertical"
              margin={{ top: 5, right: 30, left: 150, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis type="number" stroke="#666" />
              <YAxis dataKey="name" type="category" width={140} stroke="#666" style={{ fontSize: '12px' }} />
              <Tooltip
                contentStyle={{
                  backgroundColor: '#fff',
                  border: '1px solid #e5e7eb',
                  borderRadius: '8px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                }}
              />
              <Bar dataKey="value" fill="#8B5CF6" radius={[0, 4, 4, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Two charts side by side */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Número de Contatos por dia do mês */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Número de Contatos por dia do mês</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={contactsByDayData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="day" stroke="#666" style={{ fontSize: '11px' }} />
                <YAxis stroke="#666" style={{ fontSize: '11px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px' }}
                  iconType="circle"
                />
                <Bar dataKey="aberto" name="Aberto" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resgatado" name="Resgatado" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Número de Contatos por hora do dia */}
          <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-6">Número de Contatos por hora do dia</h2>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart
                data={contactsByHourData}
                margin={{ top: 5, right: 10, left: -20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis dataKey="hour" stroke="#666" style={{ fontSize: '10px' }} angle={-45} textAnchor="end" height={60} />
                <YAxis stroke="#666" style={{ fontSize: '11px' }} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#fff',
                    border: '1px solid #e5e7eb',
                    borderRadius: '8px',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.1)'
                  }}
                />
                <Legend
                  wrapperStyle={{ fontSize: '12px' }}
                  iconType="circle"
                />
                <Bar dataKey="aberto" name="Aberto" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                <Bar dataKey="resgatado" name="Resgatado" fill="#EC4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;