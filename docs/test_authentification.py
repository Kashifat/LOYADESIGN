"""
Test de l'authentification des utilisateurs
Teste la connexion via le GATEWAY
"""

import requests
import json

GATEWAY_URL = "http://127.0.0.1:9000"

def test_connexion_client():
    print("\n" + "="*60)
    print("TEST CONNEXION CLIENT")
    print("="*60)
    
    # D'abord, récupérer un client existant
    print("\n1. Récupération de la liste des clients...")
    response = requests.get(f"{GATEWAY_URL}/api/auth/clients/")
    
    if response.status_code != 200:
        print(f"❌ Erreur: Impossible de récupérer les clients ({response.status_code})")
        return
    
    clients = response.json()
    if not clients:
        print("❌ Aucun client trouvé dans la base")
        return
    
    # Prendre le premier client
    premier_client = clients[0]
    email = premier_client.get('email')
    print(f"✅ Premier client trouvé: {email}")
    print(f"   Données: {json.dumps(premier_client, indent=2, ensure_ascii=False)}")
    
    # Tester la connexion
    print(f"\n2. Test de connexion avec email: {email}")
    print("   ⚠️  Note: Le mot de passe est hashé dans la BD, test avec mot de passe générique")
    
    # Test avec un mauvais mot de passe
    print("\n   a) Test avec mauvais mot de passe...")
    payload = {
        "email": email,
        "mot_de_passe": "mauvais_password"
    }
    response = requests.post(
        f"{GATEWAY_URL}/api/auth/clients/connexion",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 401:
        print("   ✅ Échec attendu: mot de passe incorrect")
    else:
        print(f"   ⚠️  Statut inattendu: {response.status_code}")
        print(f"   Réponse: {response.text}")
    
    # Test avec le bon mot de passe (si on le connaît)
    print("\n   b) Test avec mot de passe des données de test...")
    payload = {
        "email": email,
        "mot_de_passe": "password123"  # Mot de passe utilisé dans test_insertions.py
    }
    response = requests.post(
        f"{GATEWAY_URL}/api/auth/clients/connexion",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        print("   ✅ CONNEXION RÉUSSIE !")
        result = response.json()
        print(f"   Message: {result.get('message')}")
        if 'client' in result:
            client = result['client']
            print(f"   Client connecté: {client.get('nom')} {client.get('prenom')}")
            print(f"   Email: {client.get('email')}")
    else:
        print(f"   ❌ Échec de connexion: {response.status_code}")
        print(f"   Réponse: {response.text}")


def test_connexion_admin():
    print("\n" + "="*60)
    print("TEST CONNEXION ADMIN")
    print("="*60)
    
    # Récupérer un admin
    print("\n1. Récupération de la liste des admins...")
    response = requests.get(f"{GATEWAY_URL}/api/auth/admins/")
    
    if response.status_code != 200:
        print(f"❌ Erreur: {response.status_code}")
        return
    
    admins = response.json()
    if not admins:
        print("❌ Aucun admin trouvé")
        return
    
    premier_admin = admins[0]
    email = premier_admin.get('email')
    print(f"✅ Premier admin trouvé: {email}")
    
    # Test connexion
    print(f"\n2. Test de connexion admin...")
    payload = {
        "email": email,
        "mot_de_passe": "admin123"  # Mot de passe utilisé dans test_insertions.py
    }
    response = requests.post(
        f"{GATEWAY_URL}/api/auth/admins/connexion",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        print("   ✅ CONNEXION ADMIN RÉUSSIE !")
        result = response.json()
        print(f"   Message: {result.get('message')}")
    else:
        print(f"   ❌ Échec: {response.status_code}")
        print(f"   Réponse: {response.text}")


def test_connexion_conseiller():
    print("\n" + "="*60)
    print("TEST CONNEXION CONSEILLER")
    print("="*60)
    
    # Récupérer un conseiller
    print("\n1. Récupération de la liste des conseillers...")
    response = requests.get(f"{GATEWAY_URL}/api/auth/conseillers/")
    
    if response.status_code != 200:
        print(f"❌ Erreur: {response.status_code}")
        return
    
    conseillers = response.json()
    if not conseillers:
        print("❌ Aucun conseiller trouvé")
        return
    
    premier = conseillers[0]
    email = premier.get('email')
    print(f"✅ Premier conseiller trouvé: {email}")
    
    # Test connexion
    print(f"\n2. Test de connexion conseiller...")
    payload = {
        "email": email,
        "mot_de_passe": "conseiller123"  # Mot de passe utilisé dans test_insertions.py
    }
    response = requests.post(
        f"{GATEWAY_URL}/api/auth/conseillers/connexion",
        json=payload,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        print("   ✅ CONNEXION CONSEILLER RÉUSSIE !")
        result = response.json()
        print(f"   Message: {result.get('message')}")
    else:
        print(f"   ❌ Échec: {response.status_code}")
        print(f"   Réponse: {response.text}")


def test_inscription_client():
    print("\n" + "="*60)
    print("TEST INSCRIPTION NOUVEAU CLIENT")
    print("="*60)
    
    nouveau_client = {
        "nom": "Nouveau",
        "prenom": "Test",
        "email": f"test_{int(__import__('time').time())}@example.com",
        "mot_de_passe": "test123",
        "telephone": "514-555-9999",
        "adresse": "123 rue Test",
        "province": "QC",
        "code_postal": "H1H1H1",
        "pays": "Canada",
        "adresse_de_livraison": "123 rue Test"
    }
    
    print(f"\n1. Inscription d'un nouveau client: {nouveau_client['email']}")
    response = requests.post(
        f"{GATEWAY_URL}/api/auth/clients/inscription",
        json=nouveau_client,
        headers={"Content-Type": "application/json"}
    )
    
    if response.status_code == 200:
        result = response.json()
        print(f"✅ INSCRIPTION RÉUSSIE !")
        print(f"   Message: {result.get('message')}")
        print(f"   ID Client: {result.get('id_client')}")
        
        # Tester la connexion avec ce nouveau client
        print(f"\n2. Test de connexion avec le nouveau compte...")
        payload = {
            "email": nouveau_client['email'],
            "mot_de_passe": nouveau_client['mot_de_passe']
        }
        response = requests.post(
            f"{GATEWAY_URL}/api/auth/clients/connexion",
            json=payload
        )
        
        if response.status_code == 200:
            print("   ✅ CONNEXION RÉUSSIE avec le nouveau compte !")
        else:
            print(f"   ❌ Échec connexion: {response.status_code}")
    else:
        print(f"❌ Échec inscription: {response.status_code}")
        print(f"   Réponse: {response.text}")


if __name__ == "__main__":
    print("\n" + "🔐 " * 20)
    print("TEST COMPLET DE L'AUTHENTIFICATION")
    print("🔐 " * 20)
    
    try:
        test_connexion_client()
        test_connexion_admin()
        test_connexion_conseiller()
        test_inscription_client()
        
        print("\n" + "="*60)
        print("✅ TOUS LES TESTS TERMINÉS")
        print("="*60)
        
    except Exception as e:
        print(f"\n❌ ERREUR: {e}")
        import traceback
        traceback.print_exc()
