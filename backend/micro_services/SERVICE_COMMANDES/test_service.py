"""
Tests pour le SERVICE_COMMANDES avec MySQL
"""

import requests
import json

BASE_URL = "http://127.0.0.1:5003"

def test_lister_paniers():
    """Test de listage des paniers"""
    print("\n" + "="*60)
    print("TEST: Lister paniers")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/commandes/paniers")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Nombre de paniers: {len(data)}")
    return response.status_code == 200

def test_obtenir_panier():
    """Test d'obtention d'un panier spécifique"""
    print("\n" + "="*60)
    print("TEST: Obtenir panier client ID=1")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/commandes/paniers/client/1")
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

def test_ajouter_au_panier():
    """Test d'ajout d'un produit au panier"""
    print("\n" + "="*60)
    print("TEST: Ajouter produit au panier")
    print("="*60)
    
    data = {
        "id_client": 1,
        "id_produit": 5,
        "quantite": 2
    }
    
    response = requests.post(f"{BASE_URL}/commandes/paniers/ajouter", json=data)
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200 or response.status_code == 201

def test_lister_commandes():
    """Test de listage des commandes"""
    print("\n" + "="*60)
    print("TEST: Lister commandes")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/commandes/commandes")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Nombre de commandes: {len(data)}")
    if data:
        for cmd in data[:3]:
            print(f"  - Commande #{cmd['id_commande']}: {cmd['montant_total']}$ ({cmd['statut']})")
    return response.status_code == 200

def test_obtenir_commande():
    """Test d'obtention d'une commande spécifique"""
    print("\n" + "="*60)
    print("TEST: Obtenir commande ID=1")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/commandes/commandes/1")
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

def test_creer_commande():
    """Test de création d'une commande depuis panier"""
    print("\n" + "="*60)
    print("TEST: Créer commande depuis panier")
    print("="*60)
    
    data = {
        "id_client": 1,
        "montant_total": 99.99,
        "statut": "en_attente"
    }
    
    response = requests.post(f"{BASE_URL}/commandes/commandes", json=data)
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200 or response.status_code == 201

def test_commandes_client():
    """Test d'obtention des commandes d'un client"""
    print("\n" + "="*60)
    print("TEST: Commandes du client ID=4")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/commandes/clients/4/commandes")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Nombre de commandes: {len(data)}")
    if data:
        for cmd in data:
            print(f"  - Commande #{cmd['id_commande']}: {cmd['montant_total']}$ ({cmd['statut']})")
    return response.status_code == 200

if __name__ == "__main__":
    print("\n" + "🚀 " + "="*56)
    print("TESTS SERVICE_COMMANDES (MySQL)")
    print("="*60)
    
    resultats = {
        "Lister paniers": test_lister_paniers(),
        "Obtenir panier": test_obtenir_panier(),
        "Ajouter au panier": test_ajouter_au_panier(),
        "Lister commandes": test_lister_commandes(),
        "Obtenir commande": test_obtenir_commande(),
        "Créer commande": test_creer_commande(),
        "Commandes client": test_commandes_client(),
    }
    
    print("\n" + "="*60)
    print("📊 RÉSULTATS DES TESTS")
    print("="*60)
    
    for test, resultat in resultats.items():
        statut = "✅ PASSÉ" if resultat else "❌ ÉCHOUÉ"
        print(f"{test:.<50} {statut}")
    
    total = len(resultats)
    reussis = sum(resultats.values())
    print(f"\n{reussis}/{total} tests réussis")
