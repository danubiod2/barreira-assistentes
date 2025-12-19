import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  LayoutDashboard,
  MessageSquare,
  Users,
  Bell,
  Calculator,
  FileText,
  BarChart3,
  Settings,
  UserCog,
  Workflow,
  MessageCircle,
  Monitor,
  Menu,
  X,
  LogOut
} from 'lucide-react';

const menuItems = [
  { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', color: 'text-blue-600' },
  { path: '/chatbot', icon: MessageSquare, label: 'Chatbot IA', color: 'text-green-600' },
  { path: '/monitoring', icon: Monitor, label: 'Monitor Chat', color: 'text-red-600' },
  { path: '/queue', icon: MessageCircle, label: 'Fila WhatsApp', color: 'text-green-500' },
  { path: '/clientes', icon: Users, label: 'Clientes', color: 'text-purple-600' },
  { path: '/lembretes', icon: Bell, label: 'Lembretes', color: 'text-orange-600' },

  { path: '/relatorios', icon: FileText, label: 'Relatórios', color: 'text-teal-600' },
  { path: '/fluxos', icon: Workflow, label: 'Fluxos do Bot', color: 'text-amber-600' },
  { path: '/whatsapp', icon: MessageCircle, label: 'WhatsApp', color: 'text-emerald-600' },
  { path: '/usuarios', icon: UserCog, label: 'Usuários', color: 'text-slate-600' },
  { path: '/configuracoes', icon: Settings, label: 'Configurações', color: 'text-gray-600' },
];

import { ThemeToggle } from './ThemeToggle';

interface SidebarProps {
  onLogout?: () => void;
}

const Sidebar = ({ onLogout }: SidebarProps) => {
  const location = useLocation();
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <div className={`bg-sidebar border-r border-sidebar-border transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-64'}`}>
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-sidebar-border">
        {!isCollapsed && (
          <div className="flex items-center space-x-3">
            <img src="/logo.png" alt="Barreira & Associados" className="w-8 h-8" />
            <div>
              <h1 className="text-lg font-bold text-brand-dark dark:text-white">Barreira & Associados</h1>
              <p className="text-xs text-brand-medium dark:text-gray-400">Assistente Contábil IA</p>
            </div>
          </div>
        )}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 dark:text-gray-400 transition-colors"
        >
          {isCollapsed ? <Menu className="w-5 h-5" /> : <X className="w-5 h-5" />}
        </button>
      </div>

      {/* Navigation */}
      <nav className="p-4">
        <ul className="space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;

            return (
              <li key={item.path}>
                <Link
                  to={item.path}
                  className={`flex items-center ${isCollapsed ? 'justify-center px-2' : 'space-x-3 px-3'} py-2.5 rounded-lg transition-all duration-200 group ${isActive
                    ? 'bg-brand-primary text-white shadow-md'
                    : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-gray-900 dark:hover:text-white'
                    }`}
                >
                  <item.icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-white' : item.color}`} />
                  {!isCollapsed && (
                    <span className="font-medium truncate">{item.label}</span>
                  )}
                </Link>
              </li>
            );
          })}

          {/* Logout Button in Menu */}
          <li>
            <button
              onClick={() => {
                if (onLogout) onLogout();
              }}
              className={`w-full flex items-center ${isCollapsed ? 'justify-center px-2' : 'space-x-3 px-3'} py-2.5 rounded-lg transition-all duration-200 group text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20`}
            >
              <LogOut className="w-5 h-5 flex-shrink-0" />
              {!isCollapsed && (
                <span className="font-medium truncate">Sair</span>
              )}
            </button>
          </li>
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;