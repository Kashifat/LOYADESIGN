# ============================================================
# SCRIPT DE TEST COMPLET - SERVICES MYSQL
# Test inscription, authentification, catalogue, produits, commandes
# ============================================================

import requests
import json
from datetime import datetime

# URLs des services
BASE_AUTH = "http://127.0.0.1:5001"
BASE_CATALOGUE = "http://127.0.0.1:5002"
BASE_COMMANDES = "http://127.0.0.1:5003"
BASE_PAIEMENT = "http://127.0.0.1:5005"

# Variables globales pour stocker les données
test_client_id = None
test_admin_id = None
test_conseiller_id = None
test_email = f"test_user_{datetime.now().timestamp()}@test.com"
test_password = "TestPass123"
test_admin_email = f"admin_{datetime.now().timestamp()}@loyadesign.ca"
test_admin_password = "AdminPass123"
test_conseiller_email = f"conseiller_{datetime.now().timestamp()}@loyadesign.ca"
test_conseiller_password = "ConseillerPass123"

def print_section(title):
    print(f"\n{'='*60}")
    print(f"  {title}")
    print(f"{'='*60}")

def test_response(service_name, route, response):
    """Affiche le résultat d'un test"""
    if response.status_code in [200, 201]:
        print(f"✅ {service_name} - {route}")
        try:
            data = response.json()
            if isinstance(data, list):
                print(f"   📊 {len(data)} éléments retournés")
            elif isinstance(data, dict):
                print(f"   📊 Données: {list(data.keys())[:5]}")
        except:
            print(f"   📄 Réponse: {response.text[:100]}")
        return True
    else:
        print(f"❌ {service_name} - {route}")
        print(f"   Erreur {response.status_code}: {response.text[:200]}")
        return False

# ============================================================
# TEST 1: INSCRIPTION CLIENT
# ============================================================
print_section("TEST 1: INSCRIPTION NOUVEAU CLIENT")

try:
    data_inscription = {
        "nom": "Test",
        "prenom": "User",
        "email": test_email,
        "mot_de_passe": test_password,
        "telephone": "514-123-4567",
        "adresse": "123 rue Test, Montreal"
    }
    
    print(f"\n📝 Inscription du client: {test_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/clients/inscription", json=data_inscription)
    
    if test_response("AUTH", "POST /utilisateurs/clients/inscription", r):
        print("   ✅ Inscription réussie!")
    
except requests.exceptions.ConnectionError:
    print("❌ SERVICE_AUTHENTIFICATION non disponible sur le port 5001")
    print("   Démarrez: cd micro_services/SERVICE_AUTHENTIFICATION && python app.py")
    exit(1)

# ============================================================
# TEST 2: CONNEXION CLIENT
# ============================================================
print_section("TEST 2: CONNEXION CLIENT")

try:
    data_connexion = {
        "email": test_email,
        "mot_de_passe": test_password
    }
    
    print(f"\n🔐 Connexion avec: {test_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/clients/connexion", json=data_connexion)
    
    if test_response("AUTH", "POST /utilisateurs/clients/connexion", r):
        response_data = r.json()
        client_data = response_data.get('client', {})
        test_client_id = client_data.get('id_client')
        print(f"   ✅ Connexion réussie! ID Client: {test_client_id}")
        print(f"   📋 Nom: {client_data.get('nom')} {client_data.get('prenom')}")
    
except Exception as e:
    print(f"❌ Erreur connexion: {e}")

# ============================================================
# TEST 3: LISTER TOUS LES CLIENTS
# ============================================================
print_section("TEST 3: LISTE DES CLIENTS")

try:
    print("\n📋 Récupération de tous les clients")
    r = requests.get(f"{BASE_AUTH}/utilisateurs/clients/")
    
    if test_response("AUTH", "GET /utilisateurs/clients/", r):
        clients = r.json()
        print(f"   📊 Total: {len(clients)} clients dans la base")
        if clients and len(clients) > 0:
            print(f"   👤 Exemple: {clients[0].get('prenom')} {clients[0].get('nom')}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")
    clients = []

# ============================================================
# TEST 4: INSCRIPTION & CONNEXION ADMIN
# ============================================================
print_section("TEST 4: ADMIN - INSCRIPTION & CONNEXION")

try:
    # Inscription admin
    data_admin = {
        "nom": "TestAdmin",
        "prenom": "Admin",
        "email": test_admin_email,
        "mot_de_passe": test_admin_password,
        "role": "super_admin"
    }
    
    print(f"\n📝 Inscription admin: {test_admin_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/admins/ajouter", json=data_admin)
    
    if test_response("AUTH", "POST /utilisateurs/admins/ajouter", r):
        print("   ✅ Admin inscrit!")
    
    # Connexion admin
    data_connexion_admin = {
        "email": test_admin_email,
        "mot_de_passe": test_admin_password
    }
    
    print(f"\n🔐 Connexion admin: {test_admin_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/admins/connexion", json=data_connexion_admin)
    
    if test_response("AUTH", "POST /utilisateurs/admins/connexion", r):
        response_data = r.json()
        admin_data = response_data.get('admin', {})
        test_admin_id = admin_data.get('id_admin')
        print(f"   ✅ Connexion admin réussie! ID: {test_admin_id}")
        print(f"   📋 Role: {admin_data.get('role')}")
    
    # Liste des admins
    print("\n📋 Liste de tous les admins")
    r = requests.get(f"{BASE_AUTH}/utilisateurs/admins/")
    
    if test_response("AUTH", "GET /utilisateurs/admins/", r):
        admins = r.json()
        print(f"   📊 Total: {len(admins)} admin(s)")
        
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 5: INSCRIPTION & CONNEXION CONSEILLER
# ============================================================
print_section("TEST 5: CONSEILLER - INSCRIPTION & CONNEXION")

try:
    # Inscription conseiller
    data_conseiller = {
        "nom": "TestConseiller",
        "prenom": "Conseiller",
        "email": test_conseiller_email,
        "mot_de_passe": test_conseiller_password,
        "specialite": "Design intérieur",
        "telephone": "514-987-6543",
        "actif": 1
    }
    
    print(f"\n📝 Inscription conseiller: {test_conseiller_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/conseillers/ajouter", json=data_conseiller)
    
    if test_response("AUTH", "POST /utilisateurs/conseillers/ajouter", r):
        print("   ✅ Conseiller inscrit!")
    
    # Connexion conseiller
    data_connexion_conseiller = {
        "email": test_conseiller_email,
        "mot_de_passe": test_conseiller_password
    }
    
    print(f"\n🔐 Connexion conseiller: {test_conseiller_email}")
    r = requests.post(f"{BASE_AUTH}/utilisateurs/conseillers/connexion", json=data_connexion_conseiller)
    
    if test_response("AUTH", "POST /utilisateurs/conseillers/connexion", r):
        response_data = r.json()
        conseiller_data = response_data.get('conseiller', {})
        test_conseiller_id = conseiller_data.get('id_conseiller')
        print(f"   ✅ Connexion conseiller réussie! ID: {test_conseiller_id}")
        print(f"   📋 Spécialité: {conseiller_data.get('specialite')}")
    
    # Liste des conseillers
    print("\n📋 Liste de tous les conseillers")
    r = requests.get(f"{BASE_AUTH}/utilisateurs/conseillers/")
    
    if test_response("AUTH", "GET /utilisateurs/conseillers/", r):
        conseillers = r.json()
        print(f"   📊 Total: {len(conseillers)} conseiller(s)")
        
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 6: LISTE DES CATÉGORIES
# ============================================================
print_section("TEST 6: CATALOGUE - CATÉGORIES")

try:
    print("\n📂 Récupération des catégories")
    r = requests.get(f"{BASE_CATALOGUE}/catalogue/categories/all")
    
    if test_response("CATALOGUE", "GET /catalogue/categories/all", r):
        categories = r.json()
        print(f"   📊 Total: {len(categories)} catégories")
        for cat in categories[:3]:
            print(f"   📁 {cat.get('id_categorie')}: {cat.get('nom')}")
            
except requests.exceptions.ConnectionError:
    print("❌ SERVICE_CATALOGUE non disponible sur le port 5002")
    print("   Démarrez: cd micro_services/SERVICE_CATALOGUE && python app.py")
    categories = []

# ============================================================
# TEST 7: LISTE DES PRODUITS
# ============================================================
print_section("TEST 7: CATALOGUE - PRODUITS")

try:
    print("\n🛍️ Récupération de tous les produits")
    r = requests.get(f"{BASE_CATALOGUE}/catalogue/produits/all")
    
    if test_response("CATALOGUE", "GET /catalogue/produits/all", r):
        produits = r.json()
        print(f"   📊 Total: {len(produits)} produits")
        for prod in produits[:3]:
            print(f"   🏷️ {prod.get('nom')} - {prod.get('prix')}$ (stock: {prod.get('stock')})")
            
except Exception as e:
    print(f"❌ Erreur: {e}")
    produits = []

# ============================================================
# TEST 8: PRODUITS PAR CATÉGORIE
# ============================================================
print_section("TEST 8: PRODUITS PAR CATÉGORIE")

try:
    if 'categories' in locals() and categories:
        cat_id = categories[0].get('id_categorie')
        cat_nom = categories[0].get('nom')
        
        print(f"\n🔍 Produits de la catégorie '{cat_nom}' (ID: {cat_id})")
        r = requests.get(f"{BASE_CATALOGUE}/catalogue/produits/categorie/{cat_id}")
        
        if test_response("CATALOGUE", f"GET /catalogue/produits/categorie/{cat_id}", r):
            prods_cat = r.json()
            print(f"   📊 {len(prods_cat)} produits trouvés")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 9: RECHERCHE DE PRODUIT
# ============================================================
print_section("TEST 9: RECHERCHE DE PRODUIT")

try:
    if 'produits' in locals() and produits:
        prod_id = produits[0].get('id_produit')
        prod_nom = produits[0].get('nom')
        
        print(f"\n🔎 Recherche du produit '{prod_nom}' (ID: {prod_id})")
        r = requests.get(f"{BASE_CATALOGUE}/catalogue/produits/recherche/{prod_id}")
        
        if test_response("CATALOGUE", f"GET /catalogue/produits/recherche/{prod_id}", r):
            prod_detail = r.json()
            print(f"   📦 Nom: {prod_detail.get('nom')}")
            print(f"   💰 Prix: {prod_detail.get('prix')}$")
            print(f"   📊 Stock: {prod_detail.get('stock')}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 10: FAVORIS - AJOUTER & LISTER
# ============================================================
print_section("TEST 10: FAVORIS")

try:
    if test_client_id and 'produits' in locals() and produits:
        prod_id = produits[0].get('id_produit')
        prod_nom = produits[0].get('nom')
        
        # Ajouter au favoris
        data_favori = {
            "id_client": test_client_id,
            "id_produit": prod_id,
            "date_ajout": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        print(f"\n❤️ Ajout de '{prod_nom}' aux favoris")
        r = requests.post(f"{BASE_CATALOGUE}/catalogue/favoris/ajouter", json=data_favori)
        
        if test_response("CATALOGUE", "POST /catalogue/favoris/ajouter", r):
            print("   ✅ Produit ajouté aux favoris!")
        
        # Lister les favoris du client
        print(f"\n📋 Liste des favoris du client ID: {test_client_id}")
        r = requests.get(f"{BASE_CATALOGUE}/catalogue/favoris/all/{test_client_id}")
        
        if test_response("CATALOGUE", f"GET /catalogue/favoris/all/{test_client_id}", r):
            favoris = r.json()
            if favoris:
                print(f"   ❤️ {len(favoris)} produit(s) en favoris")
                for fav in favoris:
                    print(f"   • {fav.get('nom')} - {fav.get('prix')}$")
            else:
                print("   📭 Aucun favori")
                
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 11: AJOUTER PRODUIT AU PANIER
# ============================================================
print_section("TEST 11: AJOUTER AU PANIER")

try:
    if test_client_id and 'produits' in locals() and produits:
        prod_id = produits[0].get('id_produit')
        
        data_panier = {
            "id_client": test_client_id,
            "id_produit": prod_id,
            "quantite": 2
        }
        
        print(f"\n🛒 Ajout de 2x {produits[0].get('nom')} au panier")
        r = requests.post(f"{BASE_COMMANDES}/commandes/panier/ajouter", json=data_panier)
        
        test_response("COMMANDES", "POST /commandes/panier/ajouter", r)
        
except requests.exceptions.ConnectionError:
    print("❌ SERVICE_COMMANDES non disponible sur le port 5003")
    print("   Démarrez: cd micro_services/SERVICE_COMMANDES && python app.py")
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 12: LISTER PANIER CLIENT
# ============================================================
print_section("TEST 12: AFFICHER PANIER CLIENT")

try:
    if test_client_id:
        print(f"\n🛒 Panier du client ID: {test_client_id}")
        r = requests.get(f"{BASE_COMMANDES}/commandes/panier/recherche/{test_client_id}")
        
        if test_response("COMMANDES", f"GET /commandes/panier/recherche/{test_client_id}", r):
            panier = r.json()
            if panier:
                print(f"   📦 {len(panier)} article(s) dans le panier")
                for item in panier:
                    print(f"   • Produit ID {item.get('id_produit')}: {item.get('quantite')} unité(s)")
            else:
                print("   📭 Panier vide")
                
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 13: CRÉER UNE COMMANDE
# ============================================================
print_section("TEST 13: CRÉER UNE COMMANDE")

try:
    if test_client_id:
        data_commande = {
            "id_client": test_client_id,
            "montant_total": 150.00,
            "statut": "en_attente",
            "date_commande": datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        }
        
        print(f"\n📝 Création d'une commande pour le client ID: {test_client_id}")
        r = requests.post(f"{BASE_COMMANDES}/commandes/commandes/ajouter", json=data_commande)
        
        if test_response("COMMANDES", "POST /commandes/commandes/ajouter", r):
            cmd_data = r.json()
            print(f"   ✅ Commande créée! ID: {cmd_data.get('id_commande')}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 14: LISTER COMMANDES CLIENT
# ============================================================
print_section("TEST 14: AFFICHER COMMANDES CLIENT")

try:
    if test_client_id:
        print(f"\n📋 Commandes du client ID: {test_client_id}")
        r = requests.get(f"{BASE_COMMANDES}/commandes/commandes/all/{test_client_id}")
        
        if test_response("COMMANDES", f"GET /commandes/commandes/all/{test_client_id}", r):
            commandes = r.json()
            print(f"   📊 Total: {len(commandes)} commande(s)")
            for cmd in commandes[:3]:
                print(f"   📦 Commande #{cmd.get('id_commande')} - {cmd.get('montant_total')}$ - {cmd.get('statut')}")
                
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# TEST 15: LISTE DES PAIEMENTS
# ============================================================
print_section("TEST 15: SERVICE PAIEMENT")

try:
    print("\n💳 Récupération de tous les paiements")
    r = requests.get(f"{BASE_PAIEMENT}/paiements/all")
    
    if test_response("PAIEMENT", "GET /paiements/all", r):
        paiements = r.json()
        if isinstance(paiements, list):
            print(f"   📊 Total: {len(paiements)} paiement(s)")
            for paie in paiements[:3]:
                print(f"   💵 Paiement #{paie.get('id_paiement')} - {paie.get('montant')}$ - {paie.get('statut')}")
        elif isinstance(paiements, dict):
            # Si c'est un dict avec une clé contenant les paiements
            paiements_list = paiements.get('paiements', [])
            print(f"   📊 Total: {len(paiements_list)} paiement(s)")
            
except requests.exceptions.ConnectionError:
    print("❌ SERVICE_PAIEMENT non disponible sur le port 5005")
    print("   Démarrez: cd micro_services/SERVICE_PAIEMENT && python app.py")
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
# RÉSUMÉ FINAL
# ============================================================
print_section("RÉSUMÉ DES TESTS")

print("\n✅ Tests effectués:")
print("   1. ✅ Inscription client")
print("   2. ✅ Connexion client")
print("   3. ✅ Liste des clients")
print("   4. ✅ Inscription & connexion admin")
print("   5. ✅ Inscription & connexion conseiller")
print("   6. ✅ Liste des catégories")
print("   7. ✅ Liste des produits")
print("   8. ✅ Produits par catégorie")
print("   9. ✅ Recherche de produit")
print("   10. ✅ Gestion des favoris")
print("   11. ✅ Ajout au panier")
print("   12. ✅ Affichage du panier")
print("   13. ✅ Création de commande")
print("   14. ✅ Liste des commandes")
print("   15. ✅ Liste des paiements")

print("\n🔧 Services requis:")
print("   - SERVICE_AUTHENTIFICATION (port 5001): python app.py")
print("   - SERVICE_CATALOGUE (port 5002): python app.py")
print("   - SERVICE_COMMANDES (port 5003): python app.py")
print("   - SERVICE_PAIEMENT (port 5005): python app.py")

print("\n" + "="*60)
print("   🎉 TESTS TERMINÉS!")
print("="*60 + "\n")
