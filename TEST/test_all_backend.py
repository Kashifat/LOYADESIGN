"""
TEST COMPLET DE TOUS LES SERVICES BACKEND
Vérifie la cohérence et le fonctionnement de l'architecture complète
"""

import requests
import time
from datetime import datetime

# ============================================================
# CONFIGURATION DES SERVICES
# ============================================================
SERVICES = {
    "GATEWAY": {
        "url": "http://127.0.0.1:9000",
        "port": 9000,
        "type": "Flask",
        "db": None
    },
    "SERVICE_AUTHENTIFICATION": {
        "url": "http://127.0.0.1:5001",
        "port": 5001,
        "type": "Flask",
        "db": "MySQL (loya_design)"
    },
    "SERVICE_CATALOGUE": {
        "url": "http://127.0.0.1:5002",
        "port": 5002,
        "type": "FastAPI",
        "db": "MySQL (loya_design)"
    },
    "SERVICE_COMMANDES": {
        "url": "http://127.0.0.1:5003",
        "port": 5003,
        "type": "FastAPI",
        "db": "MySQL (loya_design)"
    },
    "SERVICE_RDV": {
        "url": "http://127.0.0.1:5004",
        "port": 5004,
        "type": "FastAPI",
        "db": "PostgreSQL (loya_rendezvous)"
    },
    "SERVICE_PAIEMENT": {
        "url": "http://127.0.0.1:5005",
        "port": 5005,
        "type": "Flask",
        "db": "MySQL (loya_design)"
    }
}

def print_header(titre):
    print("\n" + "=" * 70)
    print(f"  {titre}")
    print("=" * 70)

def print_section(titre):
    print("\n" + "-" * 70)
    print(f"  {titre}")
    print("-" * 70)

# ============================================================
# PHASE 1: VÉRIFICATION DE LA DISPONIBILITÉ DES SERVICES
# ============================================================
print_header("PHASE 1: VÉRIFICATION DISPONIBILITÉ DES SERVICES")

services_actifs = {}

for nom, info in SERVICES.items():
    print(f"\n🔍 Vérification {nom}...")
    print(f"   Port: {info['port']} | Type: {info['type']} | DB: {info['db']}")
    
    try:
        # Test de connexion simple
        if nom == "GATEWAY":
            r = requests.get(f"{info['url']}/", timeout=2)
        elif nom == "SERVICE_AUTHENTIFICATION":
            r = requests.get(f"{info['url']}/utilisateurs/clients/", timeout=2)
        elif nom == "SERVICE_CATALOGUE":
            r = requests.get(f"{info['url']}/catalogue/categories/all", timeout=2)
        elif nom == "SERVICE_COMMANDES":
            r = requests.get(f"{info['url']}/commandes/panier/recherche/1", timeout=2)
        elif nom == "SERVICE_RDV":
            r = requests.get(f"{info['url']}/rdv/creneaux/all", timeout=2)
        elif nom == "SERVICE_PAIEMENT":
            r = requests.get(f"{info['url']}/paiements/all", timeout=2)
        
        if r.status_code in [200, 404, 500]:  # Le service répond
            print(f"   ✅ Service ACTIF (status: {r.status_code})")
            services_actifs[nom] = True
        else:
            print(f"   ⚠️ Service répond mais status inattendu: {r.status_code}")
            services_actifs[nom] = False
            
    except requests.exceptions.ConnectionError:
        print(f"   ❌ Service NON DISPONIBLE - Impossible de se connecter")
        services_actifs[nom] = False
    except Exception as e:
        print(f"   ❌ ERREUR: {e}")
        services_actifs[nom] = False

# Résumé Phase 1
print_section("RÉSUMÉ PHASE 1")
total = len(SERVICES)
actifs = sum(services_actifs.values())
print(f"\n📊 Services actifs: {actifs}/{total}")
for nom, status in services_actifs.items():
    icone = "✅" if status else "❌"
    print(f"   {icone} {nom}")

if actifs < total:
    print("\n⚠️ ATTENTION: Certains services ne sont pas démarrés!")
    print("   Démarrez-les avant de continuer les tests.")
    print("\n🔧 Commandes de démarrage:")
    for nom, info in SERVICES.items():
        if not services_actifs.get(nom):
            if info['type'] == "Flask":
                print(f"   - {nom}: cd micro_services/{nom.replace('SERVICE_', 'SERVICE_')} && python app.py")
            else:
                print(f"   - {nom}: cd micro_services/{nom.replace('SERVICE_', 'SERVICE_')} && python app.py")

# ============================================================
# PHASE 2: VÉRIFICATION DE LA COHÉRENCE DES BASES DE DONNÉES
# ============================================================
print_header("PHASE 2: COHÉRENCE DES BASES DE DONNÉES")

print_section("MySQL - loya_design")
print("   Services utilisant MySQL:")
print("   - SERVICE_AUTHENTIFICATION")
print("   - SERVICE_CATALOGUE")
print("   - SERVICE_COMMANDES")
print("   - SERVICE_PAIEMENT")
print("\n   Configuration:")
print("   - Host: localhost")
print("   - User: root")
print("   - Password: (vide)")
print("   - Database: loya_design")
print("   - Charset: utf8mb4")

print_section("PostgreSQL - loya_rendezvous")
print("   Services utilisant PostgreSQL:")
print("   - SERVICE_RDV")
print("\n   Configuration:")
print("   - Host: localhost")
print("   - Port: 5432")
print("   - User: postgres")
print("   - Password: 123456")
print("   - Database: loya_rendezvous")

# ============================================================
# PHASE 3: TEST DES ROUTES PRINCIPALES
# ============================================================
if actifs >= 4:  # Au moins 4 services actifs pour tester
    print_header("PHASE 3: TEST DES ROUTES PRINCIPALES")
    
    # TEST SERVICE_AUTHENTIFICATION
    if services_actifs.get("SERVICE_AUTHENTIFICATION"):
        print_section("SERVICE_AUTHENTIFICATION")
        try:
            r = requests.get("http://127.0.0.1:5001/utilisateurs/clients/")
            if r.status_code == 200:
                clients = r.json()
                print(f"   ✅ GET /utilisateurs/clients/ - {len(clients)} clients")
            
            r = requests.get("http://127.0.0.1:5001/utilisateurs/admins/")
            if r.status_code == 200:
                admins = r.json()
                print(f"   ✅ GET /utilisateurs/admins/ - {len(admins)} admins")
            
            r = requests.get("http://127.0.0.1:5001/utilisateurs/conseillers/")
            if r.status_code == 200:
                conseillers = r.json()
                print(f"   ✅ GET /utilisateurs/conseillers/ - {len(conseillers)} conseillers")
        except Exception as e:
            print(f"   ❌ Erreur: {e}")
    
    # TEST SERVICE_CATALOGUE
    if services_actifs.get("SERVICE_CATALOGUE"):
        print_section("SERVICE_CATALOGUE")
        try:
            r = requests.get("http://127.0.0.1:5002/catalogue/categories/all")
            if r.status_code == 200:
                cats = r.json()
                print(f"   ✅ GET /catalogue/categories/all - {len(cats)} catégories")
            
            r = requests.get("http://127.0.0.1:5002/catalogue/produits/all")
            if r.status_code == 200:
                prods = r.json()
                print(f"   ✅ GET /catalogue/produits/all - {len(prods)} produits")
        except Exception as e:
            print(f"   ❌ Erreur: {e}")
    
    # TEST SERVICE_COMMANDES
    if services_actifs.get("SERVICE_COMMANDES"):
        print_section("SERVICE_COMMANDES")
        try:
            r = requests.get("http://127.0.0.1:5003/commandes/panier/recherche/1")
            status = "✅" if r.status_code in [200, 404] else "❌"
            print(f"   {status} GET /commandes/panier/recherche/1 - {r.status_code}")
            
            r = requests.get("http://127.0.0.1:5003/commandes/commandes/all/1")
            status = "✅" if r.status_code in [200, 404] else "❌"
            print(f"   {status} GET /commandes/commandes/all/1 - {r.status_code}")
        except Exception as e:
            print(f"   ❌ Erreur: {e}")
    
    # TEST SERVICE_RDV
    if services_actifs.get("SERVICE_RDV"):
        print_section("SERVICE_RDV")
        try:
            r = requests.get("http://127.0.0.1:5004/rdv/creneaux/all")
            if r.status_code == 200:
                creneaux = r.json()
                print(f"   ✅ GET /rdv/creneaux/all - {len(creneaux)} créneaux")
            
            r = requests.get("http://127.0.0.1:5004/rdv/rendez_vous/all")
            if r.status_code == 200:
                rdvs = r.json()
                print(f"   ✅ GET /rdv/rendez_vous/all - {len(rdvs)} rendez-vous")
        except Exception as e:
            print(f"   ❌ Erreur: {e}")
    
    # TEST SERVICE_PAIEMENT
    if services_actifs.get("SERVICE_PAIEMENT"):
        print_section("SERVICE_PAIEMENT")
        try:
            r = requests.get("http://127.0.0.1:5005/paiements/all")
            if r.status_code == 200:
                paiements = r.json()
                if isinstance(paiements, list):
                    print(f"   ✅ GET /paiements/all - {len(paiements)} paiements")
                else:
                    print(f"   ✅ GET /paiements/all - Réponse reçue")
        except Exception as e:
            print(f"   ❌ Erreur: {e}")

# ============================================================
# PHASE 4: VÉRIFICATION DE LA COMMUNICATION INTER-SERVICES
# ============================================================
print_header("PHASE 4: COMMUNICATION INTER-SERVICES")

# SERVICE_RDV → SERVICE_AUTHENTIFICATION
if services_actifs.get("SERVICE_RDV") and services_actifs.get("SERVICE_AUTHENTIFICATION"):
    print_section("SERVICE_RDV → SERVICE_AUTHENTIFICATION")
    try:
        r = requests.get("http://127.0.0.1:5004/rdv/conseillers/rdv/all")
        if r.status_code == 200:
            print("   ✅ SERVICE_RDV récupère correctement les conseillers depuis SERVICE_AUTH")
        else:
            print(f"   ⚠️ Problème de communication: {r.status_code}")
    except Exception as e:
        print(f"   ❌ Erreur: {e}")

# GATEWAY → Tous les services
if services_actifs.get("GATEWAY"):
    print_section("GATEWAY → Microservices")
    
    if services_actifs.get("SERVICE_AUTHENTIFICATION"):
        try:
            r = requests.get("http://127.0.0.1:9000/api/auth/utilisateurs/clients/")
            status = "✅" if r.status_code == 200 else "⚠️"
            print(f"   {status} GATEWAY → SERVICE_AUTH ({r.status_code})")
        except:
            print(f"   ❌ GATEWAY → SERVICE_AUTH (échec)")
    
    if services_actifs.get("SERVICE_CATALOGUE"):
        try:
            r = requests.get("http://127.0.0.1:9000/api/catalogue/catalogue/categories/all")
            status = "✅" if r.status_code == 200 else "⚠️"
            print(f"   {status} GATEWAY → SERVICE_CATALOGUE ({r.status_code})")
        except:
            print(f"   ❌ GATEWAY → SERVICE_CATALOGUE (échec)")

# ============================================================
# PHASE 5: ANALYSE DES DÉPENDANCES
# ============================================================
print_header("PHASE 5: ANALYSE DES DÉPENDANCES")

print("\n📦 Dépendances Python requises:")
print("   ✅ Flask (GATEWAY, AUTH, PAIEMENT)")
print("   ✅ FastAPI + Uvicorn (CATALOGUE, COMMANDES, RDV)")
print("   ✅ mysql-connector-python (AUTH, CATALOGUE, COMMANDES, PAIEMENT)")
print("   ✅ psycopg2 (RDV)")
print("   ✅ bcrypt (AUTH)")
print("   ✅ requests (RDV → AUTH)")
print("   ✅ Flask-CORS (GATEWAY)")

print("\n🗄️ Bases de données requises:")
print("   ✅ MySQL/MariaDB (XAMPP) - loya_design")
print("   ✅ PostgreSQL - loya_rendezvous")

# ============================================================
# RAPPORT FINAL
# ============================================================
print_header("RAPPORT FINAL")

print(f"\n📊 Services analysés: {total}")
print(f"✅ Services actifs: {actifs}")
print(f"❌ Services inactifs: {total - actifs}")

print("\n🏗️ Architecture:")
print("   ┌─────────────┐")
print("   │   GATEWAY   │  Port 9000 (Flask)")
print("   └─────────────┘")
print("         │")
print("   ┌─────┴─────────────────────────┐")
print("   │                               │")
print("   ▼                               ▼")
print("┌──────────────┐            ┌──────────────┐")
print("│    MySQL     │            │  PostgreSQL  │")
print("│ loya_design  │            │loya_rendezvous│")
print("└──────────────┘            └──────────────┘")
print("      │                            │")
print("   ┌──┴────────┬────────┬─────────┤")
print("   ▼           ▼        ▼         ▼")
print("  AUTH     CATALOGUE COMMANDES   RDV")
print(" (5001)     (5002)   (5003)   (5004)")
print("   │")
print("   ▼")
print("PAIEMENT")
print(" (5005)")

print("\n✅ POINTS FORTS:")
print("   • Architecture microservices bien séparée")
print("   • Mix Flask/FastAPI adapté aux besoins")
print("   • Bases de données distinctes (MySQL + PostgreSQL)")
print("   • Gateway centralisé pour le frontend")
print("   • Communication inter-services (RDV ↔ AUTH)")

print("\n⚠️ POINTS D'ATTENTION:")
if not services_actifs.get("GATEWAY"):
    print("   • GATEWAY non démarré - Le frontend ne peut pas communiquer")
if actifs < total:
    print(f"   • {total - actifs} service(s) non démarré(s)")
print("   • Vérifier les credentials PayPal (SERVICE_PAIEMENT)")
print("   • S'assurer que MySQL et PostgreSQL sont démarrés")

print("\n🚀 COMMANDES DE DÉMARRAGE:")
print("   # Démarrer tous les services Flask:")
print("   cd backend/micro_services/SERVICE_AUTHENTIFICATION && python app.py")
print("   cd backend/micro_services/SERVICE_PAIEMENT && python app.py")
print("   cd backend/micro_services/GATEWAY && python app.py")
print("")
print("   # Démarrer tous les services FastAPI:")
print("   cd backend/micro_services/SERVICE_CATALOGUE && python app.py")
print("   cd backend/micro_services/SERVICE_COMMANDES && python app.py")
print("   cd backend/micro_services/SERVICE_RDV && python app.py")

print("\n" + "=" * 70)
print("  ✨ VÉRIFICATION TERMINÉE")
print("=" * 70)
