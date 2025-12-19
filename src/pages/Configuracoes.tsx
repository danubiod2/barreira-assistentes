import React, { useState, useEffect } from 'react';
import {
  Settings,
  MessageSquare,
  Brain,
  Save,
  CheckCircle,
  AlertCircle,
  Bot
} from 'lucide-react';
import api from '../services/api';
import AIChatSimulator from '../components/AIChatSimulator';

const Configuracoes = () => {
  const [activeTab, setActiveTab] = useState('ai-settings');
  const [loading, setLoading] = useState(true);

  // AI Settings State
  const [aiConfig, setAiConfig] = useState({
    provider: 'openai',
    openaiApiKey: '',
    geminiApiKey: '',
    ollamaUrl: 'http://localhost:11434',
    model: 'gpt-3.5-turbo',
    temperature: 0.7,
    maxTokens: 1000,
    sentimentAnalysis: true,
    autoLearning: true
  });
  const [testingAI, setTestingAI] = useState(false);
  const [testResultAI, setTestResultAI] = useState<{ success: boolean, message: string } | null>(null);

  // WhatsApp Settings State
  const [whatsappConfig, setWhatsappConfig] = useState({
    activeProvider: 'meta',
    // Meta
    metaPhoneNumberId: '',
    metaAccessToken: '',
    metaWebhookVerifyToken: '',
    // Twilio
    twilioAccountSid: '',
    twilioAuthToken: '',
    twilioFromNumber: '',
    // WAHA
    wahaBaseUrl: 'http://localhost:3000',
    wahaApiKey: '',
    wahaSession: 'default'
  });
  const [testingWhatsapp, setTestingWhatsapp] = useState(false);
  const [testResultWhatsapp, setTestResultWhatsapp] = useState<{ success: boolean, message: string } | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      // Load AI Settings
      const aiResponse = await api.get('/settings/ai-settings');
      const aiData = aiResponse.data;

      setAiConfig({
        provider: aiData.active_provider || 'openai',
        openaiApiKey: '', // Don't load encrypted keys
        geminiApiKey: '',
        ollamaUrl: aiData.ollama_url || 'http://localhost:11434',
        model: aiData.active_provider === 'gemini'
          ? (aiData.gemini_model || 'models/gemini-2.5-flash')
          : (aiData.active_provider === 'openai' ? aiData.openai_model : aiData.ollama_model),
        temperature: aiData.temperature || 0.7,
        maxTokens: aiData.max_tokens || 1000,
        sentimentAnalysis: aiData.sentiment_analysis ?? true,
        autoLearning: aiData.auto_learning ?? true
      });

      // Load WhatsApp Settings
      const waResponse = await api.get('/settings/whatsapp-settings');
      const waData = waResponse.data;

      setWhatsappConfig(prev => ({
        ...prev,
        activeProvider: waData.active_provider || 'meta',
        metaPhoneNumberId: waData.meta_phone_number_id || '',
        metaWebhookVerifyToken: '', // Don't show sensitive token if not needed, or show if required
        twilioAccountSid: waData.twilio_account_sid || '',
        twilioFromNumber: waData.twilio_from_number || '',
        wahaBaseUrl: waData.waha_base_url || 'http://localhost:3000',
        wahaSession: waData.waha_session || 'default'
      }));

    } catch (error) {
      console.error('Error loading settings:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTestAIConnection = async () => {
    setTestingAI(true);
    setTestResultAI(null);

    // Validate Keys locally before sending
    if (aiConfig.provider === 'openai' && !aiConfig.openaiApiKey) {
      setTestResultAI({ success: false, message: '❌ Digite a API Key da OpenAI' });
      setTestingAI(false);
      return;
    }
    if (aiConfig.provider === 'gemini' && !aiConfig.geminiApiKey) {
      // Only if we haven't saved it before (which we can't easily validade here without "set" flag)
      // But for testing new connection, user should input it.
      // Let's assume user inputs it.
    }

    try {
      const response = await api.post('/chat/test-provider', {
        provider_type: aiConfig.provider,
        config: {
          api_key: aiConfig.provider === 'openai' ? aiConfig.openaiApiKey : aiConfig.geminiApiKey,
          model: aiConfig.model,
          base_url: aiConfig.ollamaUrl
        }
      });

      if (response.data.success) {
        setTestResultAI({ success: true, message: '✅ Conexão estabelecida com sucesso!' });
      } else {
        setTestResultAI({ success: false, message: `❌ ${response.data.error || 'Erro na conexão'}` });
      }
    } catch (error) {
      setTestResultAI({ success: false, message: '❌ Erro ao conectar com servidor' });
    } finally {
      setTestingAI(false);
    }
  };

  const handleSaveAI = async () => {
    try {
      // FORCE correct model for Gemini
      const modelToSave = aiConfig.provider === 'gemini'
        ? 'models/gemini-2.5-flash'
        : aiConfig.model;

      await api.put('/settings/ai-settings', {
        active_provider: aiConfig.provider,
        openai_api_key: aiConfig.openaiApiKey,
        openai_model: aiConfig.provider === 'openai' ? aiConfig.model : undefined,
        gemini_api_key: aiConfig.geminiApiKey,
        gemini_model: 'models/gemini-2.5-flash', // Always enforce this for Gemini
        ollama_url: aiConfig.ollamaUrl,
        ollama_model: aiConfig.provider === 'ollama' ? aiConfig.model : undefined,
        temperature: aiConfig.temperature,
        max_tokens: aiConfig.maxTokens,
        sentiment_analysis: aiConfig.sentimentAnalysis,
        auto_learning: aiConfig.autoLearning
      });

      // Update local state to reflect the forced model if needed
      if (aiConfig.provider === 'gemini') {
        setAiConfig(prev => ({ ...prev, model: 'models/gemini-2.5-flash' }));
      }

      alert('✅ Configurações de IA salvas!');
    } catch (error) {
      console.error(error);
      alert('❌ Erro ao salvar configurações de IA');
    }
  };

  const handleSaveWhatsapp = async () => {
    try {
      await api.put('/settings/whatsapp-settings', {
        active_provider: whatsappConfig.activeProvider,
        // Meta
        meta_phone_number_id: whatsappConfig.activeProvider === 'meta' ? whatsappConfig.metaPhoneNumberId : undefined,
        meta_access_token: whatsappConfig.activeProvider === 'meta' ? whatsappConfig.metaAccessToken : undefined,
        meta_webhook_verify_token: whatsappConfig.activeProvider === 'meta' ? whatsappConfig.metaWebhookVerifyToken : undefined,
        // Twilio
        twilio_account_sid: whatsappConfig.activeProvider === 'twilio' ? whatsappConfig.twilioAccountSid : undefined,
        twilio_auth_token: whatsappConfig.activeProvider === 'twilio' ? whatsappConfig.twilioAuthToken : undefined,
        twilio_from_number: whatsappConfig.activeProvider === 'twilio' ? whatsappConfig.twilioFromNumber : undefined,
        // WAHA
        waha_base_url: whatsappConfig.activeProvider === 'waha' ? whatsappConfig.wahaBaseUrl : undefined,
        waha_api_key: whatsappConfig.activeProvider === 'waha' ? whatsappConfig.wahaApiKey : undefined,
        waha_session: whatsappConfig.activeProvider === 'waha' ? whatsappConfig.wahaSession : undefined,
      });
      alert('✅ Configurações do WhatsApp salvas!');
    } catch (error) {
      console.error(error);
      alert('❌ Erro ao salvar configurações do WhatsApp');
    }
  };

  const tabs = [
    { id: 'ai-settings', name: 'Integração IA', icon: Brain },
    { id: 'whatsapp', name: 'WhatsApp', icon: MessageSquare }
  ];

  if (loading) {
    return <div className="p-8 flex justify-center text-gray-500">Carregando configurações...</div>;
  }

  return (
    <div className="p-6 bg-background min-h-screen">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Configurações</h1>
        <p className="text-gray-600 mt-1">Gerencie a Inteligência Artificial e Canais de Comunicação</p>
      </div>

      <div className="flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <div className="w-full md:w-64 flex-shrink-0">
          <nav className="space-y-2">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg text-left transition-colors ${activeTab === tab.id
                      ? 'bg-brand-primary text-white shadow-md'
                      : 'bg-white text-gray-700 hover:bg-gray-50 border border-transparent hover:border-gray-200'
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{tab.name}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 bg-white rounded-xl shadow-sm border border-gray-200 p-6">

          {/* AI Settings Tab */}
          {activeTab === 'ai-settings' && (
            <div className="space-y-8">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Bot className="w-6 h-6 text-brand-primary" />
                  Provedor de Inteligência Artificial
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
                  <button
                    onClick={() => setAiConfig(prev => ({ ...prev, provider: 'openai', model: 'gpt-3.5-turbo' }))}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${aiConfig.provider === 'openai'
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="font-semibold text-lg mb-1">OpenAI</div>
                    <div className="text-sm text-gray-500">GPT-3.5, GPT-4</div>
                  </button>

                  <button
                    onClick={() => setAiConfig(prev => ({ ...prev, provider: 'gemini', model: 'models/gemini-2.5-flash' }))}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${aiConfig.provider === 'gemini'
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="font-semibold text-lg mb-1">Google Gemini</div>
                    <div className="text-sm text-gray-500">Gemini 2.5 Flash</div>
                  </button>

                  <button
                    onClick={() => setAiConfig(prev => ({ ...prev, provider: 'ollama', model: 'llama2' }))}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${aiConfig.provider === 'ollama'
                        ? 'border-blue-500 bg-blue-50 ring-1 ring-blue-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="font-semibold text-lg mb-1">Ollama</div>
                    <div className="text-sm text-gray-500">Local LLM</div>
                  </button>
                </div>

                {/* API Keys & Config inputs */}
                <div className="bg-gray-50 rounded-xl p-6 space-y-4 border border-gray-100">
                  {aiConfig.provider === 'openai' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">OpenAI API Key</label>
                      <input
                        type="password"
                        value={aiConfig.openaiApiKey}
                        onChange={e => setAiConfig(prev => ({ ...prev, openaiApiKey: e.target.value }))}
                        placeholder="sk-..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                    </div>
                  )}

                  {aiConfig.provider === 'gemini' && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Google Gemini API Key</label>
                      <input
                        type="password"
                        value={aiConfig.geminiApiKey}
                        onChange={e => setAiConfig(prev => ({ ...prev, geminiApiKey: e.target.value }))}
                        placeholder="AIza..."
                        className="w-full border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      />
                      <p className="text-xs text-gray-500 mt-1">Usando modelo: <strong>models/gemini-2.5-flash</strong></p>
                    </div>
                  )}

                  {/* General Settings */}
                  <div className="grid grid-cols-2 gap-4 pt-4 border-t border-gray-200">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Temperatura ({aiConfig.temperature})</label>
                      <input
                        type="range"
                        min="0"
                        max="1"
                        step="0.1"
                        value={aiConfig.temperature}
                        onChange={e => setAiConfig(prev => ({ ...prev, temperature: parseFloat(e.target.value) }))}
                        className="w-full"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Max Tokens</label>
                      <input
                        type="number"
                        value={aiConfig.maxTokens}
                        onChange={e => setAiConfig(prev => ({ ...prev, maxTokens: parseInt(e.target.value) }))}
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                      />
                    </div>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex items-center gap-4 mt-6">
                  <button
                    onClick={handleTestAIConnection}
                    disabled={testingAI}
                    className="px-6 py-2.5 bg-white border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 disabled:opacity-50 flex items-center gap-2"
                  >
                    {testingAI ? <div className="w-4 h-4 border-2 border-gray-500 border-t-transparent rounded-full animate-spin" /> : <CheckCircle className="w-4 h-4" />}
                    Testar Conexão
                  </button>

                  <button
                    onClick={handleSaveAI}
                    className="px-6 py-2.5 bg-brand-primary text-white font-medium rounded-lg hover:bg-opacity-90 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    Salvar Alterações
                  </button>
                </div>

                {/* Test Result Message */}
                {testResultAI && (
                  <div className={`mt-4 p-4 rounded-lg flex items-start gap-3 ${testResultAI.success ? 'bg-green-50 text-green-800' : 'bg-red-50 text-red-800'
                    }`}>
                    {testResultAI.success ? <CheckCircle className="w-5 h-5 flex-shrink-0" /> : <AlertCircle className="w-5 h-5 flex-shrink-0" />}
                    <p>{testResultAI.message}</p>
                  </div>
                )}
              </div>

              {/* Chat Simulator */}
              {testResultAI?.success && (
                <div className="pt-8 border-t border-gray-200">
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-gray-900">Simulador de Chat</h3>
                    <p className="text-gray-500 text-sm">Teste a interação da IA com mensagens reais</p>
                  </div>
                  <AIChatSimulator />
                </div>
              )}
            </div>
          )}

          {/* WhatsApp Settings Tab */}
          {activeTab === 'whatsapp' && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <MessageSquare className="w-6 h-6 text-green-600" />
                Configuração do WhatsApp
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  { id: 'meta', name: 'Meta Cloud API', desc: 'Oficial' },
                  { id: 'twilio', name: 'Twilio', desc: 'Pago por msg' },
                  { id: 'waha', name: 'WAHA', desc: 'Self-hosted' }
                ].map(provider => (
                  <button
                    key={provider.id}
                    onClick={() => setWhatsappConfig(prev => ({ ...prev, activeProvider: provider.id }))}
                    className={`p-4 border-2 rounded-xl text-left transition-all ${whatsappConfig.activeProvider === provider.id
                        ? 'border-green-500 bg-green-50 ring-1 ring-green-500'
                        : 'border-gray-200 hover:border-gray-300 hover:bg-gray-50'
                      }`}
                  >
                    <div className="font-semibold text-lg">{provider.name}</div>
                    <div className="text-sm text-gray-500">{provider.desc}</div>
                  </button>
                ))}
              </div>

              <div className="bg-gray-50 rounded-xl p-6 space-y-4 border border-gray-100">
                {whatsappConfig.activeProvider === 'meta' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number ID</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.metaPhoneNumberId}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, metaPhoneNumberId: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Access Token</label>
                      <input
                        type="password"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.metaAccessToken}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, metaAccessToken: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Webhook Verify Token</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.metaWebhookVerifyToken}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, metaWebhookVerifyToken: e.target.value }))}
                      />
                    </div>
                  </>
                )}

                {whatsappConfig.activeProvider === 'waha' && (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">WAHA Base URL</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.wahaBaseUrl}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, wahaBaseUrl: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Session Name</label>
                      <input
                        type="text"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.wahaSession}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, wahaSession: e.target.value }))}
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">API Key (Opcional)</label>
                      <input
                        type="password"
                        className="w-full border border-gray-300 rounded-lg px-3 py-2"
                        value={whatsappConfig.wahaApiKey}
                        onChange={e => setWhatsappConfig(prev => ({ ...prev, wahaApiKey: e.target.value }))}
                      />
                    </div>
                  </>
                )}
              </div>

              <div className="flex items-center gap-4 mt-6">
                <button
                  onClick={handleSaveWhatsapp}
                  className="px-6 py-2.5 bg-brand-primary text-white font-medium rounded-lg hover:bg-opacity-90 flex items-center gap-2"
                >
                  <Save className="w-4 h-4" />
                  Salvar Configurações
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Configuracoes;