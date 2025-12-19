# 🚀 Deployment Guide - Complete

## 📋 Overview

Este guia cobre o deployment completo do sistema:
- **Backend**: FastAPI + SQLAlchemy + Redis
- **Frontend**: React + Vite

---

## 🔧 Pré-requisitos

### Servidor
- Ubuntu 20.04+ ou similar
- Python 3.9+
- Node.js 18+
- PostgreSQL 14+
- Redis 6+
- NGINX
- SSL Certificate (Let's Encrypt)

### Domínios
- `api.yourdomain.com` - Backend API
- `app.yourdomain.com` - Frontend App

---

## 🗄️ Backend Deployment

### 1. Preparar Servidor

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install dependencies
sudo apt install -y python3-pip python3-venv postgresql postgresql-contrib redis-server nginx certbot python3-certbot-nginx

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
```

### 2. Configurar PostgreSQL

```bash
# Create database and user
sudo -u postgres psql

CREATE DATABASE barreira_db;
CREATE USER barreira_user WITH PASSWORD 'your_secure_password';
GRANT ALL PRIVILEGES ON DATABASE barreira_db TO barreira_user;
\q
```

### 3. Configurar Redis

```bash
# Start Redis
sudo systemctl start redis-server
sudo systemctl enable redis-server

# Test Redis
redis-cli ping
# Should return: PONG
```

### 4. Deploy Backend

```bash
# Create app directory
sudo mkdir -p /var/www/barreira-backend
cd /var/www/barreira-backend

# Clone repository (or upload files)
git clone <your-repo-url> .

# Create virtual environment
python3 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://barreira_user:your_secure_password@localhost/barreira_db
SECRET_KEY=$(openssl rand -hex 32)
REDIS_URL=redis://localhost:6379/0
ENVIRONMENT=production
DEBUG=False
EOF

# Initialize database
python -m app.core.init_db

# Test server
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 5. Configurar Systemd Service

```bash
# Create service file
sudo nano /etc/systemd/system/barreira-backend.service
```

```ini
[Unit]
Description=Barreira Backend API
After=network.target postgresql.service redis.service

[Service]
Type=notify
User=www-data
Group=www-data
WorkingDirectory=/var/www/barreira-backend
Environment="PATH=/var/www/barreira-backend/venv/bin"
ExecStart=/var/www/barreira-backend/venv/bin/uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
Restart=always

[Install]
WantedBy=multi-user.target
```

```bash
# Start service
sudo systemctl daemon-reload
sudo systemctl start barreira-backend
sudo systemctl enable barreira-backend
sudo systemctl status barreira-backend
```

### 6. Configurar NGINX (Backend)

```bash
sudo nano /etc/nginx/sites-available/barreira-backend
```

```nginx
server {
    listen 80;
    server_name api.yourdomain.com;

    location / {
        proxy_pass http://localhost:8000;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        
        # WebSocket support
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_read_timeout 86400;
    }
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/barreira-backend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 7. Configurar SSL (Backend)

```bash
sudo certbot --nginx -d api.yourdomain.com
```

---

## 🎨 Frontend Deployment

### 1. Build Frontend

```bash
cd /var/www/barreira-frontend

# Install dependencies
npm install

# Create production .env
cat > .env.production << EOF
VITE_API_URL=https://api.yourdomain.com/api/v1
VITE_WS_URL=wss://api.yourdomain.com/api/v1
EOF

# Build for production
npm run build
```

### 2. Configurar NGINX (Frontend)

```bash
sudo nano /etc/nginx/sites-available/barreira-frontend
```

```nginx
server {
    listen 80;
    server_name app.yourdomain.com;
    root /var/www/barreira-frontend/dist;
    index index.html;

    location / {
        try_files $uri $uri/ /index.html;
    }

    # Cache static assets
    location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
        expires 1y;
        add_header Cache-Control "public, immutable";
    }

    # Gzip compression
    gzip on;
    gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
}
```

```bash
# Enable site
sudo ln -s /etc/nginx/sites-available/barreira-frontend /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx
```

### 3. Configurar SSL (Frontend)

```bash
sudo certbot --nginx -d app.yourdomain.com
```

---

## 🔒 Segurança

### 1. Firewall

```bash
sudo ufw allow 22/tcp
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw enable
```

### 2. Fail2Ban

```bash
sudo apt install fail2ban
sudo systemctl enable fail2ban
sudo systemctl start fail2ban
```

### 3. PostgreSQL Security

```bash
sudo nano /etc/postgresql/14/main/pg_hba.conf
```

```
# Only allow local connections
local   all             all                                     peer
host    all             all             127.0.0.1/32            md5
```

---

## 📊 Monitoramento

### 1. Logs

```bash
# Backend logs
sudo journalctl -u barreira-backend -f

# NGINX logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log

# PostgreSQL logs
sudo tail -f /var/log/postgresql/postgresql-14-main.log
```

### 2. Health Checks

```bash
# Backend health
curl https://api.yourdomain.com/api/v1/monitoring/health

# Frontend
curl https://app.yourdomain.com
```

### 3. Monitoring Dashboard

Acesse: `https://api.yourdomain.com/api/v1/monitoring`

---

## 🔄 CI/CD com GitHub Actions

### .github/workflows/deploy.yml

```yaml
name: Deploy

on:
  push:
    branches: [main]

jobs:
  deploy-backend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Deploy to server
        uses: appleboy/ssh-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          script: |
            cd /var/www/barreira-backend
            git pull
            source venv/bin/activate
            pip install -r requirements.txt
            sudo systemctl restart barreira-backend

  deploy-frontend:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Build
        run: |
          npm install
          npm run build
      
      - name: Deploy
        uses: appleboy/scp-action@master
        with:
          host: ${{ secrets.SERVER_HOST }}
          username: ${{ secrets.SERVER_USER }}
          key: ${{ secrets.SSH_PRIVATE_KEY }}
          source: "dist/*"
          target: "/var/www/barreira-frontend/"
```

---

## 🧪 Testes Pós-Deploy

```bash
# 1. Test backend API
curl https://api.yourdomain.com/api/v1/monitoring/ping

# 2. Test WebSocket
wscat -c wss://api.yourdomain.com/api/v1/ws/test-123

# 3. Test frontend
curl https://app.yourdomain.com

# 4. Test database connection
psql -U barreira_user -d barreira_db -c "SELECT 1;"

# 5. Test Redis
redis-cli ping
```

---

## 📈 Performance Optimization

### 1. PostgreSQL Tuning

```bash
sudo nano /etc/postgresql/14/main/postgresql.conf
```

```conf
shared_buffers = 256MB
effective_cache_size = 1GB
maintenance_work_mem = 64MB
checkpoint_completion_target = 0.9
wal_buffers = 16MB
default_statistics_target = 100
random_page_cost = 1.1
effective_io_concurrency = 200
work_mem = 4MB
min_wal_size = 1GB
max_wal_size = 4GB
```

### 2. Redis Tuning

```bash
sudo nano /etc/redis/redis.conf
```

```conf
maxmemory 256mb
maxmemory-policy allkeys-lru
```

### 3. NGINX Tuning

```bash
sudo nano /etc/nginx/nginx.conf
```

```nginx
worker_processes auto;
worker_connections 1024;
keepalive_timeout 65;
client_max_body_size 10M;
```

---

## 🔧 Manutenção

### Backup Database

```bash
# Create backup
pg_dump -U barreira_user barreira_db > backup_$(date +%Y%m%d).sql

# Restore backup
psql -U barreira_user barreira_db < backup_20231219.sql
```

### Update Application

```bash
# Backend
cd /var/www/barreira-backend
git pull
source venv/bin/activate
pip install -r requirements.txt
sudo systemctl restart barreira-backend

# Frontend
cd /var/www/barreira-frontend
git pull
npm install
npm run build
```

---

## ✅ Checklist Final

- [ ] PostgreSQL configurado e rodando
- [ ] Redis configurado e rodando
- [ ] Backend deployado e rodando
- [ ] Frontend buildado e servido
- [ ] NGINX configurado
- [ ] SSL certificates instalados
- [ ] Firewall configurado
- [ ] Logs funcionando
- [ ] Monitoring acessível
- [ ] Backups configurados
- [ ] CI/CD configurado (opcional)

---

**Status:** Production Ready! 🚀
