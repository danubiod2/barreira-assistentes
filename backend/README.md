# Backend API - Quick Start Guide

## 🚀 Início Rápido

### 1. Instalar Dependências

```bash
cd backend
pip install -r requirements.txt
```

### 2. Configurar Variáveis de Ambiente

Edite o arquivo `.env`:

```env
DATABASE_URL=sqlite:///./barreira.db
SECRET_KEY=your-secret-key-here
API_V1_STR=/api/v1
PROJECT_NAME=Barreira Assistentes
```

### 3. Inicializar Banco de Dados

```bash
python -m app.core.init_db
```

### 4. Executar o Servidor

```bash
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

---

## 📚 API Endpoints

### Base URL
```
http://localhost:8000/api/v1
```

### Documentação Interativa
- **Swagger UI**: http://localhost:8000/docs
- **ReDoc**: http://localhost:8000/redoc

---

## 🔥 Endpoints Principais

### Clients
- `GET /clients` - Listar clientes
- `POST /clients` - Criar cliente
- `GET /clients/{id}` - Obter cliente
- `PUT /clients/{id}` - Atualizar cliente
- `DELETE /clients/{id}` - Deletar cliente

### Lembretes
- `GET /lembretes` - Listar lembretes
- `POST /lembretes` - Criar lembrete
- `GET /lembretes/upcoming?days=7` - Lembretes próximos
- `PATCH /lembretes/{id}/complete` - Marcar como concluído

### Flows
- `GET /flows` - Listar fluxos
- `POST /flows` - Criar fluxo
- `POST /flows/{id}/execute` - Executar fluxo
- `GET /flows/{id}/analytics` - Analytics do fluxo
- `POST /flows/{id}/duplicate?new_name=Nome` - Duplicar fluxo

### Conversations
- `GET /conversations` - Listar conversas
- `POST /conversations` - Criar conversa
- `GET /conversations/{id}/messages` - Mensagens
- `POST /conversations/{id}/messages` - Enviar mensagem
- `POST /conversations/{id}/assign` - Atribuir a usuário
- `POST /conversations/{id}/transfer` - Transferir
- `POST /conversations/{id}/close` - Fechar conversa

### Dashboard
- `GET /dashboard/stats` - Estatísticas gerais
- `GET /dashboard/charts/queue-consumption` - Gráfico de filas
- `GET /dashboard/charts/contacts-by-day` - Contatos por dia
- `GET /dashboard/charts/contacts-by-hour` - Contatos por hora

### Users
- `GET /users` - Listar usuários
- `POST /users` - Criar usuário
- `PATCH /users/{id}/password` - Alterar senha
- `PATCH /users/{id}/status` - Ativar/Desativar

### Departments
- `GET /departments` - Listar departamentos
- `POST /departments` - Criar departamento

### Knowledge
- `GET /knowledge` - Listar artigos
- `GET /knowledge/search?q=termo` - Buscar artigos
- `GET /knowledge/{id}` - Ver artigo (incrementa views)

---

## 📝 Exemplos de Uso

### Criar Cliente

```bash
curl -X POST http://localhost:8000/api/v1/clients \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao@example.com",
    "telefone": "11999999999",
    "cpf_cnpj": "12345678900",
    "tipo": "PF",
    "status": "ativo"
  }'
```

### Criar Lembrete

```bash
curl -X POST http://localhost:8000/api/v1/lembretes \
  -H "Content-Type: application/json" \
  -d '{
    "tipo": "Pagamento",
    "descricao": "Pagar fornecedor",
    "data_vencimento": "2025-12-25",
    "urgencia": "alta",
    "status": "pendente"
  }'
```

### Buscar Artigos de Conhecimento

```bash
curl http://localhost:8000/api/v1/knowledge/search?q=atendimento
```

---

## 🏗️ Arquitetura

```
app/
├── api/v1/          # Endpoints da API
├── core/            # Configurações e utilitários
├── crud/            # Operações de banco de dados
├── models/          # Modelos SQLAlchemy
├── schemas/         # Schemas Pydantic
└── services/        # Lógica de negócio
```

---

## ✅ Funcionalidades Implementadas

- ✅ CRUD completo para todas entidades
- ✅ Validação com Pydantic
- ✅ Tratamento de erros customizado
- ✅ Logging estruturado
- ✅ Paginação e filtros
- ✅ Soft delete
- ✅ Password hashing
- ✅ Autenticação de usuários

---

## 🔧 Desenvolvimento

### Estrutura de Código

Todos os módulos seguem o padrão:
1. **Schema** (Pydantic) - Validação
2. **CRUD** - Acesso a dados
3. **Service** - Lógica de negócio
4. **Endpoint** - API REST

### Adicionar Novo Módulo

1. Criar schema em `app/schemas/`
2. Criar CRUD em `app/crud/`
3. Criar service em `app/services/`
4. Criar endpoints em `app/api/v1/`
5. Registrar no router `app/api/v1/__init__.py`

---

## 📊 Status do Projeto

**Progresso: 75% Completo**

- ✅ Core Infrastructure
- ✅ Schemas (11)
- ✅ CRUD (8)
- ✅ Services (9)
- ✅ Endpoints (49+)
- ⏳ WhatsApp Integration
- ⏳ Reports & Monitoring
- ⏳ WebSocket Support
- ⏳ Tests

---

## 🐛 Troubleshooting

### Erro de Conexão com Banco

```bash
python -m app.core.init_db
```

### Porta 8000 em Uso

```bash
uvicorn app.main:app --reload --port 8001
```

### Reinstalar Dependências

```bash
pip install -r requirements.txt --force-reinstall
```

---

**Documentação completa**: http://localhost:8000/docs
