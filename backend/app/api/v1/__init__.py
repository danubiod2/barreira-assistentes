from fastapi import APIRouter
from app.api.v1 import (
    auth,
    chat,
    whatsapp,
    settings,
    clients,
    flows,
    departments,
    knowledge,
    dashboard
)

# Import new endpoint modules
try:
    from app.api.v1 import lembretes
except ImportError:
    lembretes = None

try:
    from app.api.v1 import conversations
except ImportError:
    conversations = None

try:
    from app.api.v1 import flows_endpoints
except ImportError:
    flows_endpoints = None

try:
    from app.api.v1 import dashboard_endpoints
except ImportError:
    dashboard_endpoints = None

try:
    from app.api.v1 import departments_endpoints
except ImportError:
    departments_endpoints = None

try:
    from app.api.v1 import knowledge_endpoints
except ImportError:
    knowledge_endpoints = None

try:
    from app.api.v1 import users_endpoints
except ImportError:
    users_endpoints = None

try:
    from app.api.v1 import websocket_endpoints
except ImportError:
    websocket_endpoints = None

try:
    from app.api.v1 import reports_endpoints
except ImportError:
    reports_endpoints = None

try:
    from app.api.v1 import monitoring_endpoints
except ImportError:
    monitoring_endpoints = None

try:
    from app.api.v1 import cache_endpoints
except ImportError:
    cache_endpoints = None

try:
    from app.api.v1 import tasks_endpoints
except ImportError:
    tasks_endpoints = None

api_router = APIRouter()

# Core endpoints
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])
api_router.include_router(chat.router, prefix="/chat", tags=["chat"])
api_router.include_router(whatsapp.router, prefix="/whatsapp", tags=["whatsapp"])
api_router.include_router(settings.router, prefix="/settings", tags=["settings"])
api_router.include_router(clients.router, prefix="/clients", tags=["clients"])

# New endpoints with fallback to existing
if lembretes:
    api_router.include_router(lembretes.router, prefix="/lembretes", tags=["lembretes"])

if conversations:
    api_router.include_router(conversations.router, prefix="/conversations", tags=["conversations"])

if flows_endpoints:
    api_router.include_router(flows_endpoints.router, prefix="/flows", tags=["flows"])
else:
    api_router.include_router(flows.router, prefix="/flows", tags=["flows"])

if dashboard_endpoints:
    api_router.include_router(dashboard_endpoints.router, prefix="/dashboard", tags=["dashboard"])
else:
    api_router.include_router(dashboard.router, prefix="/dashboard", tags=["dashboard"])

if departments_endpoints:
    api_router.include_router(departments_endpoints.router, prefix="/departments", tags=["departments"])
else:
    api_router.include_router(departments.router, prefix="/departments", tags=["departments"])

if knowledge_endpoints:
    api_router.include_router(knowledge_endpoints.router, prefix="/knowledge", tags=["knowledge"])
else:
    api_router.include_router(knowledge.router, prefix="/knowledge", tags=["knowledge"])

if users_endpoints:
    api_router.include_router(users_endpoints.router, prefix="/users", tags=["users"])

# Advanced features
if websocket_endpoints:
    api_router.include_router(websocket_endpoints.router, tags=["websocket"])

if reports_endpoints:
    api_router.include_router(reports_endpoints.router, prefix="/reports", tags=["reports"])

if monitoring_endpoints:
    api_router.include_router(monitoring_endpoints.router, prefix="/monitoring", tags=["monitoring"])

# Optional features
if cache_endpoints:
    api_router.include_router(cache_endpoints.router, prefix="/cache", tags=["cache"])

if tasks_endpoints:
    api_router.include_router(tasks_endpoints.router, prefix="/tasks", tags=["tasks"])

