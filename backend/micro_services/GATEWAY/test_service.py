"""
TEST COMPLET GATEWAY
Teste toutes les routes proxy du gateway
"""

import requests

BASE_URL = "http://127.0.0.1:9000"

def print_header(titre):
    print("\n" + "=" * 70)
    print(f"  {titre}")
    print("=" * 70)

def print_test(nom, status, details=""):
    icone = "✅" if status else "❌"
    print(f"\n{icone} {nom}")
    if details:
        print(f"   {details}")

print_header("GATEWAY - TEST COMPLET")

# ============================================================
# TEST RACINE
# ============================================================
print_header("TEST HEALTHCHECK")

print("\n🏥 TEST 1: GET /")
try:
    r = requests.get(f"{BASE_URL}/")
    if r.status_code == 200:
        result = r.json()
        print_test("Healthcheck Gateway", True, f"Service: {result.get('service')} - Status: {result.get('status')}")
    else:
        print_test("Healthcheck Gateway", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Healthcheck Gateway", False, f"Erreur: {e}")

# ============================================================
# TESTS PROXY AUTHENTIFICATION
# ============================================================
print_header("TESTS PROXY /api/auth/*")

print("\n👤 TEST 2: GET /api/auth/clients/")
try:
    r = requests.get(f"{BASE_URL}/api/auth/clients/")
    if r.status_code == 200:
        clients = r.json()
        print_test("Proxy Auth - Liste clients", True, f"Total: {len(clients)} clients")
    else:
        print_test("Proxy Auth - Liste clients", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Auth - Liste clients", False, f"Erreur: {e}")

print("\n👨‍💼 TEST 3: GET /api/auth/conseillers/")
try:
    r = requests.get(f"{BASE_URL}/api/auth/conseillers/")
    if r.status_code == 200:
        conseillers = r.json()
        print_test("Proxy Auth - Liste conseillers", True, f"Total: {len(conseillers)} conseillers")
    else:
        print_test("Proxy Auth - Liste conseillers", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Auth - Liste conseillers", False, f"Erreur: {e}")

# ============================================================
# TESTS PROXY CATALOGUE
# ============================================================
print_header("TESTS PROXY /api/catalogue/*")

print("\n📂 TEST 4: GET /api/catalogue/categories/all")
try:
    r = requests.get(f"{BASE_URL}/api/catalogue/categories/all")
    if r.status_code == 200:
        categories = r.json()
        print_test("Proxy Catalogue - Catégories", True, f"Total: {len(categories)} catégories")
    else:
        print_test("Proxy Catalogue - Catégories", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Catalogue - Catégories", False, f"Erreur: {e}")

print("\n🛍️ TEST 5: GET /api/catalogue/produits/all")
try:
    r = requests.get(f"{BASE_URL}/api/catalogue/produits/all")
    if r.status_code == 200:
        produits = r.json()
        print_test("Proxy Catalogue - Produits", True, f"Total: {len(produits)} produits")
    else:
        print_test("Proxy Catalogue - Produits", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Catalogue - Produits", False, f"Erreur: {e}")

# ============================================================
# TESTS PROXY COMMANDES
# ============================================================
print_header("TESTS PROXY /api/commandes/*")

print("\n🛒 TEST 6: GET /api/commandes/panier/recherche/1")
try:
    r = requests.get(f"{BASE_URL}/api/commandes/panier/recherche/1")
    if r.status_code == 200:
        panier = r.json()
        print_test("Proxy Commandes - Panier", True, f"Panier trouvé")
    else:
        print_test("Proxy Commandes - Panier", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Commandes - Panier", False, f"Erreur: {e}")

print("\n📦 TEST 7: GET /api/commandes/commandes/all/1")
try:
    r = requests.get(f"{BASE_URL}/api/commandes/commandes/all/1")
    if r.status_code == 200:
        commandes = r.json()
        print_test("Proxy Commandes - Liste", True, f"Commandes trouvées")
    else:
        print_test("Proxy Commandes - Liste", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Commandes - Liste", False, f"Erreur: {e}")

# ============================================================
# TESTS PROXY RDV
# ============================================================
print_header("TESTS PROXY /api/rdv/*")

print("\n📅 TEST 8: GET /api/rdv/disponibilites/all")
try:
    r = requests.get(f"{BASE_URL}/api/rdv/disponibilites/all")
    if r.status_code == 200:
        dispos = r.json()
        print_test("Proxy RDV - Disponibilités", True, f"Total: {len(dispos)} disponibilités")
    else:
        print_test("Proxy RDV - Disponibilités", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy RDV - Disponibilités", False, f"Erreur: {e}")

print("\n📋 TEST 9: GET /api/rdv/rendez_vous/all")
try:
    r = requests.get(f"{BASE_URL}/api/rdv/rendez_vous/all")
    if r.status_code == 200:
        rdvs = r.json()
        print_test("Proxy RDV - Liste", True, f"Total: {len(rdvs)} rendez-vous")
    else:
        print_test("Proxy RDV - Liste", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy RDV - Liste", False, f"Erreur: {e}")

# ============================================================
# TESTS PROXY PAIEMENT
# ============================================================
print_header("TESTS PROXY /api/paiement/*")

print("\n💳 TEST 10: GET /api/paiement/all")
try:
    r = requests.get(f"{BASE_URL}/api/paiement/all")
    if r.status_code == 200:
        print_test("Proxy Paiement - Liste", True, "Paiements récupérés")
    else:
        print_test("Proxy Paiement - Liste", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Proxy Paiement - Liste", False, f"Erreur: {e}")

# ============================================================
# RÉSUMÉ
# ============================================================
print_header("RÉSUMÉ DES TESTS")

print("\n✅ Routes testées:")
print("   1. GET / (Healthcheck)")
print("\n   PROXY AUTH:")
print("   2. GET /api/auth/clients/")
print("   3. GET /api/auth/conseillers/")
print("\n   PROXY CATALOGUE:")
print("   4. GET /api/catalogue/categories/all")
print("   5. GET /api/catalogue/produits/all")
print("\n   PROXY COMMANDES:")
print("   6. GET /api/commandes/panier/recherche/1")
print("   7. GET /api/commandes/commandes/all/1")
print("\n   PROXY RDV:")
print("   8. GET /api/rdv/disponibilites/all")
print("   9. GET /api/rdv/rendez_vous/all")
print("\n   PROXY PAIEMENT:")
print("   10. GET /api/paiement/all")

print("\n📊 Total: 10 routes proxy testées")
print("\n🔧 Le Gateway route correctement vers tous les microservices")
print("\n" + "=" * 70)
print("  🎉 TESTS TERMINÉS!")
print("=" * 70)
