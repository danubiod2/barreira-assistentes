# Instruções para Reiniciar o Backend

## Problema
O endpoint `/api/v1/chat/test-provider` existe no código mas retorna 404 porque o backend está rodando uma versão antiga.

## Solução

### Passo 1: Parar o Backend
No terminal onde o backend está rodando, pressione `Ctrl + C`

### Passo 2: Reiniciar o Backend
```bash
cd backend
venv\Scripts\uvicorn.exe app.main:app --reload
```

### Passo 3: Verificar se está funcionando
Após reiniciar, você deve ver algo como:
```
INFO:     Uvicorn running on http://0.0.0.0:8000 (Press CTRL+C to quit)
INFO:     Started reloader process
INFO:     Started server process
INFO:     Waiting for application startup.
INFO:     Application startup complete.
```

### Passo 4: Testar novamente
1. Volte para http://localhost:5173/configuracoes
2. Vá em "Configurações IA"
3. Selecione Gemini
4. Insira sua API Key
5. Clique em "Testar Conexão"

## Endpoints Disponíveis Após Reiniciar

✅ `/api/v1/chat/test-provider` - Testar conexão com provider de IA
✅ `/api/v1/settings/ai-settings` - Salvar/carregar configurações de IA
✅ `/api/v1/settings/whatsapp-settings` - Salvar/carregar configurações WhatsApp

## Nota
O flag `--reload` faz com que o servidor reinicie automaticamente quando você fizer mudanças no código no futuro.
