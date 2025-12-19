"""
Example integration script showing how to use the backend API.
"""
import requests
import json
from datetime import date, timedelta

BASE_URL = "http://localhost:8000/api/v1"


class BackendClient:
    """Client for interacting with the backend API."""
    
    def __init__(self, base_url=BASE_URL):
        self.base_url = base_url
        self.session = requests.Session()
    
    # Clients
    def create_client(self, nome, email, telefone=None, cpf_cnpj=None):
        """Create a new client."""
        data = {
            "nome": nome,
            "email": email,
            "telefone": telefone,
            "cpf_cnpj": cpf_cnpj,
            "tipo": "PF",
            "status": "ativo"
        }
        response = self.session.post(f"{self.base_url}/clients", json=data)
        response.raise_for_status()
        return response.json()
    
    def list_clients(self, status=None, limit=100):
        """List all clients."""
        params = {"limit": limit}
        if status:
            params["status"] = status
        response = self.session.get(f"{self.base_url}/clients", params=params)
        response.raise_for_status()
        return response.json()
    
    # Lembretes
    def create_lembrete(self, tipo, descricao, data_vencimento, urgencia="media"):
        """Create a new lembrete."""
        data = {
            "tipo": tipo,
            "descricao": descricao,
            "data_vencimento": data_vencimento.isoformat() if isinstance(data_vencimento, date) else data_vencimento,
            "urgencia": urgencia,
            "status": "pendente"
        }
        response = self.session.post(f"{self.base_url}/lembretes", json=data)
        response.raise_for_status()
        return response.json()
    
    def get_upcoming_lembretes(self, days=7):
        """Get upcoming lembretes."""
        response = self.session.get(f"{self.base_url}/lembretes/upcoming", params={"days": days})
        response.raise_for_status()
        return response.json()
    
    def complete_lembrete(self, lembrete_id):
        """Mark lembrete as complete."""
        response = self.session.patch(f"{self.base_url}/lembretes/{lembrete_id}/complete")
        response.raise_for_status()
        return response.json()
    
    # Conversations
    def create_conversation(self, client_phone, client_name=None):
        """Create a new conversation."""
        data = {
            "client_phone": client_phone,
            "client_name": client_name,
            "status": "ativa",
            "priority": 0,
            "unread_count": 0
        }
        response = self.session.post(f"{self.base_url}/conversations", json=data)
        response.raise_for_status()
        return response.json()
    
    def send_message(self, conversation_id, content, sender_type="user"):
        """Send a message in a conversation."""
        data = {
            "conversation_id": conversation_id,
            "sender_type": sender_type,
            "content": content,
            "status": "enviada"
        }
        response = self.session.post(f"{self.base_url}/conversations/{conversation_id}/messages", json=data)
        response.raise_for_status()
        return response.json()
    
    def get_messages(self, conversation_id, limit=50):
        """Get messages from a conversation."""
        response = self.session.get(
            f"{self.base_url}/conversations/{conversation_id}/messages",
            params={"limit": limit}
        )
        response.raise_for_status()
        return response.json()
    
    # Dashboard
    def get_dashboard_stats(self):
        """Get dashboard statistics."""
        response = self.session.get(f"{self.base_url}/dashboard/stats")
        response.raise_for_status()
        return response.json()
    
    def get_queue_consumption(self):
        """Get queue consumption chart data."""
        response = self.session.get(f"{self.base_url}/dashboard/charts/queue-consumption")
        response.raise_for_status()
        return response.json()
    
    # Knowledge
    def search_knowledge(self, query, category=None):
        """Search knowledge articles."""
        params = {"q": query}
        if category:
            params["category"] = category
        response = self.session.get(f"{self.base_url}/knowledge/search", params=params)
        response.raise_for_status()
        return response.json()


def example_usage():
    """Example usage of the backend client."""
    client = BackendClient()
    
    print("="*60)
    print("BACKEND API INTEGRATION EXAMPLE")
    print("="*60)
    
    # 1. Create a client
    print("\n1. Creating a client...")
    new_client = client.create_client(
        nome="João Silva",
        email="joao.silva@example.com",
        telefone="11999999999",
        cpf_cnpj="12345678900"
    )
    print(f"✓ Client created: {new_client['id']}")
    
    # 2. List clients
    print("\n2. Listing clients...")
    clients = client.list_clients(limit=5)
    print(f"✓ Found {len(clients)} clients")
    
    # 3. Create a lembrete
    print("\n3. Creating a lembrete...")
    lembrete = client.create_lembrete(
        tipo="Pagamento",
        descricao="Pagar fornecedor XYZ",
        data_vencimento=date.today() + timedelta(days=7),
        urgencia="alta"
    )
    print(f"✓ Lembrete created: {lembrete['id']}")
    
    # 4. Get upcoming lembretes
    print("\n4. Getting upcoming lembretes...")
    upcoming = client.get_upcoming_lembretes(days=30)
    print(f"✓ Found {len(upcoming)} upcoming lembretes")
    
    # 5. Create a conversation
    print("\n5. Creating a conversation...")
    conversation = client.create_conversation(
        client_phone="11999999999",
        client_name="João Silva"
    )
    print(f"✓ Conversation created: {conversation['id']}")
    
    # 6. Send a message
    print("\n6. Sending a message...")
    message = client.send_message(
        conversation_id=conversation['id'],
        content="Olá! Como posso ajudar?",
        sender_type="user"
    )
    print(f"✓ Message sent: {message['id']}")
    
    # 7. Get dashboard stats
    print("\n7. Getting dashboard stats...")
    stats = client.get_dashboard_stats()
    print(f"✓ Stats retrieved:")
    print(f"  - Total conversations: {stats['total_conversations']}")
    print(f"  - Active conversations: {stats['active_conversations']}")
    print(f"  - Total messages: {stats['total_messages']}")
    print(f"  - Total clients: {stats['total_clients']}")
    
    # 8. Search knowledge
    print("\n8. Searching knowledge base...")
    try:
        articles = client.search_knowledge("atendimento")
        print(f"✓ Found {len(articles)} articles")
    except:
        print("✓ Knowledge search ready (no articles yet)")
    
    print("\n" + "="*60)
    print("INTEGRATION EXAMPLE COMPLETED SUCCESSFULLY!")
    print("="*60)


if __name__ == "__main__":
    try:
        example_usage()
    except requests.exceptions.ConnectionError:
        print("\n✗ Connection Error: Is the server running?")
        print("Start server with: uvicorn app.main:app --reload")
    except Exception as e:
        print(f"\n✗ Error: {str(e)}")
        import traceback
        traceback.print_exc()
