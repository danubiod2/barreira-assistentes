import requests
import json

url = "http://localhost:8000/api/v1/chat/test"
data = {
    "message": "Teste de conexão"
}
try:
    response = requests.post(url, json=data)
    print(f"Status Code: {response.status_code}")
    print(f"Response: {response.text}")
except Exception as e:
    print(f"Error: {e}")
