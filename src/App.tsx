import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import ChatBot from './pages/ChatBot';
import Clientes from './pages/Clientes';
import Lembretes from './pages/Lembretes';

import Relatorios from './pages/Relatorios';
import Configuracoes from './pages/Configuracoes';
import Usuarios from './pages/Usuarios';
import Fluxos from './pages/Fluxos';
import WhatsApp from './pages/WhatsApp';
import Monitoring from './pages/Monitoring';
import AttendanceQueue from './pages/AttendanceQueue';
import ChatAttendance from './pages/ChatAttendance';
import Login from './pages/Login';
import './App.css';

import { ThemeProvider } from './context/ThemeContext';
import { Header } from './components/Header';
import { authService } from './services/auth';

function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated on mount
    const checkAuth = async () => {
      if (authService.isAuthenticated()) {
        try {
          await authService.getCurrentUser();
          setIsLoggedIn(true);
        } catch {
          authService.logout();
        }
      }
      setLoading(false);
    };
    checkAuth();
  }, []);

  const onLogoutHandler = () => {
    authService.logout();
    setIsLoggedIn(false);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-background">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary mx-auto"></div>
          <p className="mt-4 text-gray-600">Carregando...</p>
        </div>
      </div>
    );
  }

  return (
    <ThemeProvider>
      {!isLoggedIn ? (
        <Login onLogin={() => setIsLoggedIn(true)} />
      ) : (
        <Router>
          <div className="flex h-screen bg-background text-foreground transition-colors duration-300">
            <Sidebar onLogout={onLogoutHandler} />
            <div className="flex-1 flex flex-col overflow-hidden">
              <Header />
              <main className="flex-1 overflow-auto p-6">
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/chatbot" element={<ChatBot />} />
                  <Route path="/monitoring" element={<Monitoring />} />
                  <Route path="/queue" element={<AttendanceQueue />} />
                  <Route path="/chat/:conversationId" element={<ChatAttendance />} />
                  <Route path="/clientes" element={<Clientes />} />
                  <Route path="/lembretes" element={<Lembretes />} />

                  <Route path="/relatorios" element={<Relatorios />} />
                  <Route path="/fluxos" element={<Fluxos />} />
                  <Route path="/whatsapp" element={<WhatsApp />} />
                  <Route path="/usuarios" element={<Usuarios />} />
                  <Route path="/configuracoes" element={<Configuracoes />} />
                </Routes>
              </main>
            </div>
          </div>
        </Router>
      )}
    </ThemeProvider>
  );
}

export default App;