"""
Test rapide du SERVICE_IA pour la recherche produits via le chat.
Assurez-vous que:
- SERVICE_CATALOGUE tourne sur http://127.0.0.1:5002
- SERVICE_IA tourne sur http://127.0.0.1:5010
"""

import requests

IA_URL = "http://127.0.0.1:5010/ia/chat"

def test_chat_search(message: str):
    payload = {
        "message": message,
        "top_k": 3,
        "model_type": "openai",
        "model_name": "gpt-3.5-turbo"
    }
    r = requests.post(IA_URL, json=payload, timeout=20)
    print("Status:", r.status_code)
    try:
        data = r.json()
    except Exception:
        print("Response:", r.text[:400])
        return
    print("Intent:", data.get("intent"))
    print("Answer:\n", data.get("answer"))

if __name__ == "__main__":
    print("\n=== Test 1: canapé < 500$ ===")
    test_chat_search("Je cherche un canapé")

    print("\n=== Test 2: luminaires entre 100 et 300 ===")
    test_chat_search("Montre des luminaires entre 100 et 300")

    print("\n=== Test 3: table basse autour de 250 ===")
    test_chat_search("Je veux une table basse autour de 250")
