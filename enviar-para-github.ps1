# Script para enviar projeto ao GitHub
# Execute este script em um NOVO terminal PowerShell

Write-Host "🚀 Iniciando envio para GitHub..." -ForegroundColor Green
Write-Host ""

# Navegar para o diretório do projeto
Set-Location "c:\Users\nubio\OneDrive\Desktop\barreira-assistentes (1)\barreira-assistentes"

# Configurar Git
Write-Host "⚙️  Configurando Git..." -ForegroundColor Yellow
git config --global user.name "nubiod2-lgtm"
git config --global user.email "nubiod2@gmail.com"

# Inicializar repositório
Write-Host "📦 Inicializando repositório..." -ForegroundColor Yellow
git init

# Adicionar arquivos
Write-Host "📝 Adicionando arquivos..." -ForegroundColor Yellow
git add .

# Fazer commit
Write-Host "💾 Fazendo commit..." -ForegroundColor Yellow
git commit -m "feat: initial commit - complete backend and frontend implementation

- Backend: 76+ REST API endpoints with FastAPI
- Frontend: React + TypeScript interface  
- WebSocket: Real-time chat implementation
- Cache: Redis integration for performance
- Reports: Analytics and monitoring system
- Docs: Complete documentation
- Tests: Automated testing scripts"

# Renomear branch
Write-Host "🌿 Renomeando branch para main..." -ForegroundColor Yellow
git branch -M main

Write-Host ""
Write-Host "✅ Repositório local configurado!" -ForegroundColor Green
Write-Host ""
Write-Host "📋 PRÓXIMOS PASSOS:" -ForegroundColor Cyan
Write-Host ""
Write-Host "1. Crie o repositório no GitHub:" -ForegroundColor White
Write-Host "   https://github.com/new" -ForegroundColor Gray
Write-Host ""
Write-Host "2. Nome do repositório: barreira-assistentes" -ForegroundColor White
Write-Host ""
Write-Host "3. NÃO marque 'Add README' ou '.gitignore'" -ForegroundColor White
Write-Host ""
Write-Host "4. Depois de criar, execute:" -ForegroundColor White
Write-Host ""
Write-Host "   git remote add origin https://github.com/nubiod2-lgtm/barreira-assistentes.git" -ForegroundColor Yellow
Write-Host "   git push -u origin main" -ForegroundColor Yellow
Write-Host ""
Write-Host "5. Quando pedir senha, use um Personal Access Token:" -ForegroundColor White
Write-Host "   https://github.com/settings/tokens" -ForegroundColor Gray
Write-Host ""

Read-Host "Pressione Enter para fechar"
