import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend
} from 'recharts';
import { MessageSquare, Clock, ThumbsUp, AlertCircle } from 'lucide-react';

const ServiceMetrics = () => {
  // Mock Data
  const queueData = [
    { name: 'Departamento Pessoal', value: 2422, color: '#8884d8' },
    { name: 'Legal e Societário', value: 1164, color: '#82ca9d' },
    { name: 'Financeiro', value: 663, color: '#ffc658' },
    { name: 'Fiscal', value: 433, color: '#ff8042' },
    { name: 'Contábil', value: 282, color: '#8dd1e1' },
    { name: 'Secretaria/Adm', value: 112, color: '#a4de6c' },
    { name: 'Comercial/Contato', value: 110, color: '#d0ed57' },
    { name: 'Envio de Doc', value: 0, color: '#ffc658' },
  ];

  const dailyContactsData = Array.from({ length: 30 }, (_, i) => ({
    day: i + 1,
    ativos: Math.floor(Math.random() * 30),
    receptivos: Math.floor(Math.random() * 40),
  }));

  const hourlyContactsData = [
    { hour: '00:00', ativos: 0, receptivos: 0 },
    { hour: '01:00', ativos: 0, receptivos: 0 },
    { hour: '02:00', ativos: 0, receptivos: 0 },
    { hour: '03:00', ativos: 0, receptivos: 0 },
    { hour: '04:00', ativos: 0, receptivos: 0 },
    { hour: '05:00', ativos: 0, receptivos: 0 },
    { hour: '06:00', ativos: 0, receptivos: 0 },
    { hour: '07:00', ativos: 2, receptivos: 5 },
    { hour: '08:00', ativos: 15, receptivos: 37 },
    { hour: '09:00', ativos: 25, receptivos: 51 },
    { hour: '10:00', ativos: 30, receptivos: 56 },
    { hour: '11:00', ativos: 18, receptivos: 33 },
    { hour: '12:00', ativos: 10, receptivos: 22 },
    { hour: '13:00', ativos: 28, receptivos: 53 },
    { hour: '14:00', ativos: 22, receptivos: 39 },
    { hour: '15:00', ativos: 15, receptivos: 28 },
    { hour: '16:00', ativos: 5, receptivos: 5 },
    { hour: '17:00', ativos: 2, receptivos: 3 },
    { hour: '18:00', ativos: 1, receptivos: 1 },
    { hour: '19:00', ativos: 0, receptivos: 1 },
    { hour: '20:00', ativos: 0, receptivos: 1 },
    { hour: '21:00', ativos: 0, receptivos: 0 },
    { hour: '22:00', ativos: 0, receptivos: 0 },
    { hour: '23:00', ativos: 0, receptivos: 0 },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-bold text-gray-900">Gestão de Atendimento</h2>
        <div className="flex space-x-2">
          <select className="text-sm border border-gray-300 rounded-lg px-3 py-1 bg-white">
            <option>Hoje</option>
            <option>Esta Semana</option>
            <option>Este Mês</option>
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Atendimentos</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">1,248</h3>
              <p className="text-sm text-green-600 mt-1 flex items-center">
                <span className="font-medium">+12%</span>
                <span className="text-gray-500 ml-1">vs semana anterior</span>
              </p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <MessageSquare className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-600">Tempo Médio (TMA)</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">4m 32s</h3>
              <p className="text-sm text-green-600 mt-1 flex items-center">
                <span className="font-medium">-8%</span>
                <span className="text-gray-500 ml-1">melhoria</span>
              </p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Clock className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-600">CSAT Score</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">4.8/5.0</h3>
              <p className="text-sm text-green-600 mt-1 flex items-center">
                <span className="font-medium">+0.2</span>
                <span className="text-gray-500 ml-1">pontos</span>
              </p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <ThumbsUp className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-sm font-medium text-gray-600">Taxa de Resolução</p>
              <h3 className="text-2xl font-bold text-gray-900 mt-2">94%</h3>
              <p className="text-sm text-gray-500 mt-1 flex items-center">
                <span className="font-medium">Estável</span>
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <AlertCircle className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Consumo por Fila */}
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900 mb-6">Consumo por fila</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              layout="vertical"
              data={queueData}
              margin={{ top: 5, right: 30, left: 20, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" horizontal={false} />
              <XAxis type="number" />
              <YAxis dataKey="name" type="category" width={150} />
              <Tooltip />
              <Bar dataKey="value" fill="#8884d8" barSize={20} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Número de Contatos por dia do mês */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Número de Contatos por dia do mês</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={dailyContactsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="day" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ativos" stackId="a" fill="#8884d8" />
                <Bar dataKey="receptivos" stackId="a" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Número de Contatos por hora do dia */}
        <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-200">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Número de Contatos por hora do dia</h3>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={hourlyContactsData}
                margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" vertical={false} />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="ativos" stackId="a" fill="#8884d8" />
                <Bar dataKey="receptivos" stackId="a" fill="#82ca9d" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ServiceMetrics;
