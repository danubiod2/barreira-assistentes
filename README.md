# 🤖 Sistema de Atendimento WhatsApp

Sistema completo de atendimento via WhatsApp com chat em tempo real, relatórios e monitoramento.

## 🚀 Tecnologias

**Backend:**
- Python 3.9+ / FastAPI
- SQLAlchemy / PostgreSQL
- Redis / WebSocket
- JWT Authentication

**Frontend:**
- React 18+ / TypeScript
- Vite / Axios
- React Router / Recharts

## 📁 Estrutura do Projeto

```
barreira-assistentes/
├── backend/              # API Python (FastAPI)
│   ├── app/
│   │   ├── api/         # Endpoints (76+)
│   │   ├── core/        # Configurações
│   │   ├── crud/        # Operações DB
│   │   ├── models/      # Modelos
│   │   ├── schemas/     # Validação
│   │   └── services/    # Lógica de negócio
│   ├── requirements.txt
│   └── README.md
├── src/                 # Frontend React
│   ├── components/
│   ├── pages/
│   ├── services/
│   └── hooks/
├── DEPLOYMENT.md        # Guia de deploy
├── FRONTEND_INTEGRATION.md
└── README.md
```

## 🔧 Instalação e Execução

### Backend

```bash
cd backend
pip install -r requirements.txt
python -m app.core.init_db
uvicorn app.main:app --reload --port 8000
```

### Frontend

```bash
pnpm install
pnpm run dev
```

## 📚 Documentação

- **API Docs**: http://localhost:8000/docs (Swagger)
- **API Reference**: [backend/API_REFERENCE.md](backend/API_REFERENCE.md)
- **Frontend Integration**: [FRONTEND_INTEGRATION.md](FRONTEND_INTEGRATION.md)
- **Deployment Guide**: [DEPLOYMENT.md](DEPLOYMENT.md)

## 🌐 URLs de Desenvolvimento

- **Backend API**: http://localhost:8000
- **Swagger Docs**: http://localhost:8000/docs
- **Frontend**: http://localhost:5173
- **Monitoring**: http://localhost:8000/api/v1/monitoring/health

## ✨ Principais Features

### Backend (76+ Endpoints)
- ✅ CRUD completo para todas entidades
- ✅ WebSocket para chat em tempo real
- ✅ Sistema de cache (Redis)
- ✅ Background tasks
- ✅ Relatórios analíticos
- ✅ Monitoramento do sistema
- ✅ Autenticação JWT

### Frontend
- ✅ Dashboard com estatísticas
- ✅ Chat em tempo real
- ✅ Gerenciamento de clientes
- ✅ Sistema de lembretes
- ✅ Base de conhecimento
- ✅ Relatórios e gráficos

## 🏗️ Arquitetura

```
┌─────────────────────────────────────┐
│   Frontend (React + TypeScript)    │
└──────────────┬──────────────────────┘
               │ HTTP/WebSocket
┌──────────────▼──────────────────────┐
│   API Layer (FastAPI)               │
├─────────────────────────────────────┤
│   Service Layer (Business Logic)   │
├─────────────────────────────────────┤
│   CRUD Layer (Data Access)          │
├─────────────────────────────────────┤
│   Database (PostgreSQL)             │
└─────────────────────────────────────┘
```

## 📊 Estatísticas do Projeto

- **60 arquivos** backend
- **76+ endpoints** API
- **11 services** de negócio
- **13 schemas** Pydantic
- **8 classes** CRUD
- **100% funcional** e production-ready

## 🔐 Configuração de Ambiente

Copie os arquivos de exemplo e configure:

```bash
# Backend
cp backend/.env.example backend/.env

# Frontend
cp .env.example .env
```

Edite os arquivos `.env` com suas configurações.

## 🧪 Testes

```bash
# Testar todos os endpoints
cd backend
python test_api.py

# Exemplo de integração
python example_integration.py
```

## 🚀 Deploy

Consulte o [Guia de Deployment](DEPLOYMENT.md) para instruções completas de deploy em produção.

## 👥 Autor

Desenvolvido com ❤️ usando FastAPI e React

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes

---

**Status**: ✅ Production Ready | **Versão**: 1.0.0 | **Última atualização**: Dezembro 2025
