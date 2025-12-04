"""
Tests pour le SERVICE_PAIEMENT avec MySQL
"""

import requests
import json

BASE_URL = "http://127.0.0.1:5005"

def test_lister_paiements():
    """Test de listage des paiements"""
    print("\n" + "="*60)
    print("TEST: Lister paiements")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/paiements/paiements")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Nombre de paiements: {len(data)}")
    if data:
        for pmt in data[:3]:
            print(f"  - Paiement #{pmt['id_paiement']}: {pmt['montant']}$ ({pmt['statut']})")
    return response.status_code == 200

def test_obtenir_paiement():
    """Test d'obtention d'un paiement spécifique"""
    print("\n" + "="*60)
    print("TEST: Obtenir paiement ID=1")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/paiements/paiements/1")
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

def test_paiements_commande():
    """Test d'obtention des paiements d'une commande"""
    print("\n" + "="*60)
    print("TEST: Paiements de la commande ID=1")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/paiements/commandes/1/paiements")
    print(f"Status: {response.status_code}")
    data = response.json()
    print(f"Nombre de paiements: {len(data)}")
    if data:
        for pmt in data:
            print(f"  - {pmt['montant']}$ - {pmt['mode_paiement']} ({pmt['statut']})")
    return response.status_code == 200

def test_creer_paiement():
    """Test de création d'un paiement"""
    print("\n" + "="*60)
    print("TEST: Créer paiement")
    print("="*60)
    
    data = {
        "id_commande": 3,
        "montant": 299.95,
        "mode_paiement": "paypal",
        "statut": "en_attente",
        "transaction_id": "PAYPAL-TEST-999"
    }
    
    response = requests.post(f"{BASE_URL}/paiements/paiements", json=data)
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200 or response.status_code == 201

def test_modifier_statut_paiement():
    """Test de modification du statut d'un paiement"""
    print("\n" + "="*60)
    print("TEST: Modifier statut paiement")
    print("="*60)
    
    data = {
        "statut": "réussi"
    }
    
    response = requests.put(f"{BASE_URL}/paiements/paiements/3", json=data)
    print(f"Status: {response.status_code}")
    print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

def test_statistiques_paiements():
    """Test des statistiques de paiements"""
    print("\n" + "="*60)
    print("TEST: Statistiques paiements")
    print("="*60)
    
    response = requests.get(f"{BASE_URL}/paiements/stats")
    print(f"Status: {response.status_code}")
    if response.status_code == 200:
        print(f"Réponse: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    return response.status_code == 200

if __name__ == "__main__":
    print("\n" + "🚀 " + "="*56)
    print("TESTS SERVICE_PAIEMENT (MySQL)")
    print("="*60)
    
    resultats = {
        "Lister paiements": test_lister_paiements(),
        "Obtenir paiement": test_obtenir_paiement(),
        "Paiements commande": test_paiements_commande(),
        "Créer paiement": test_creer_paiement(),
        "Modifier statut": test_modifier_statut_paiement(),
        "Statistiques": test_statistiques_paiements(),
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
