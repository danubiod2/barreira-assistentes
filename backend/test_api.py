"""
Test script to verify backend endpoints are working.
Run this after starting the server with: uvicorn app.main:app --reload
"""
import requests
import json
from datetime import date, timedelta

BASE_URL = "http://localhost:8000/api/v1"


def print_response(response, endpoint_name):
    """Print formatted response."""
    print(f"\n{'='*60}")
    print(f"Testing: {endpoint_name}")
    print(f"Status: {response.status_code}")
    if response.status_code < 400:
        print(f"✓ Success")
        if response.text:
            try:
                data = response.json()
                if isinstance(data, list):
                    print(f"Items returned: {len(data)}")
                    if data:
                        print(f"First item: {json.dumps(data[0], indent=2, default=str)}")
                else:
                    print(f"Response: {json.dumps(data, indent=2, default=str)}")
            except:
                print(f"Response: {response.text[:200]}")
    else:
        print(f"✗ Error: {response.text}")
    print(f"{'='*60}")


def test_health():
    """Test health endpoint."""
    response = requests.get(f"{BASE_URL.replace('/api/v1', '')}/health")
    print_response(response, "Health Check")
    return response.status_code == 200


def test_dashboard_stats():
    """Test dashboard stats."""
    response = requests.get(f"{BASE_URL}/dashboard/stats")
    print_response(response, "Dashboard Stats")
    return response.status_code == 200


def test_clients():
    """Test clients endpoints."""
    # List clients
    response = requests.get(f"{BASE_URL}/clients")
    print_response(response, "List Clients")
    
    # Create client
    client_data = {
        "nome": "Test Client",
        "email": f"test{date.today().strftime('%Y%m%d')}@example.com",
        "telefone": "11999999999",
        "cpf_cnpj": "12345678900",
        "tipo": "PF",
        "status": "ativo"
    }
    response = requests.post(f"{BASE_URL}/clients", json=client_data)
    print_response(response, "Create Client")
    
    if response.status_code == 201:
        client_id = response.json()["id"]
        
        # Get client
        response = requests.get(f"{BASE_URL}/clients/{client_id}")
        print_response(response, "Get Client")
        
        # Update client
        update_data = {"nome": "Updated Test Client"}
        response = requests.put(f"{BASE_URL}/clients/{client_id}", json=update_data)
        print_response(response, "Update Client")
        
        # Delete client
        response = requests.delete(f"{BASE_URL}/clients/{client_id}")
        print_response(response, "Delete Client")
        
        return True
    
    return False


def test_lembretes():
    """Test lembretes endpoints."""
    # List lembretes
    response = requests.get(f"{BASE_URL}/lembretes")
    print_response(response, "List Lembretes")
    
    # Create lembrete
    lembrete_data = {
        "tipo": "Test",
        "descricao": "Test reminder",
        "data_vencimento": (date.today() + timedelta(days=7)).isoformat(),
        "urgencia": "media",
        "status": "pendente"
    }
    response = requests.post(f"{BASE_URL}/lembretes", json=lembrete_data)
    print_response(response, "Create Lembrete")
    
    # Get upcoming
    response = requests.get(f"{BASE_URL}/lembretes/upcoming?days=30")
    print_response(response, "Get Upcoming Lembretes")
    
    return response.status_code == 200


def test_departments():
    """Test departments endpoints."""
    response = requests.get(f"{BASE_URL}/departments")
    print_response(response, "List Departments")
    return response.status_code == 200


def test_knowledge():
    """Test knowledge endpoints."""
    response = requests.get(f"{BASE_URL}/knowledge")
    print_response(response, "List Knowledge Articles")
    return response.status_code == 200


def test_users():
    """Test users endpoints."""
    response = requests.get(f"{BASE_URL}/users")
    print_response(response, "List Users")
    return response.status_code == 200


def main():
    """Run all tests."""
    print("\n" + "="*60)
    print("BACKEND API TESTS")
    print("="*60)
    
    tests = [
        ("Health Check", test_health),
        ("Dashboard Stats", test_dashboard_stats),
        ("Clients CRUD", test_clients),
        ("Lembretes", test_lembretes),
        ("Departments", test_departments),
        ("Knowledge", test_knowledge),
        ("Users", test_users),
    ]
    
    results = []
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except requests.exceptions.ConnectionError:
            print(f"\n✗ Connection Error: Is the server running?")
            print(f"Start server with: uvicorn app.main:app --reload")
            return
        except Exception as e:
            print(f"\n✗ Error in {test_name}: {str(e)}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "="*60)
    print("TEST SUMMARY")
    print("="*60)
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✓ PASS" if result else "✗ FAIL"
        print(f"{status} - {test_name}")
    
    print(f"\nTotal: {passed}/{total} tests passed")
    print("="*60)


if __name__ == "__main__":
    main()
