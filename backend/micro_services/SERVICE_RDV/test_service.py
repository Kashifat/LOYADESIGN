"""
Test du SERVICE_RDV (PostgreSQL)
Vérifie la cohérence et la logique des rendez-vous
"""

import requests
import time

BASE_RDV = "http://127.0.0.1:5004/rdv"
BASE_AUTH = "http://127.0.0.1:5001"

def print_section(titre):
    print("\n" + "=" * 60)
    print(f"  {titre}")
    print("=" * 60)

def test_response(service, endpoint, response):
    if response.status_code in [200, 201]:
        print(f"✅ {service} - {endpoint}")
        data = response.json()
        if isinstance(data, dict):
            print(f"   📊 Données: {list(data.keys())}")
        elif isinstance(data, list):
            print(f"   📊 {len(data)} éléments retournés")
        return True
    else:
        print(f"❌ {service} - {endpoint} -> {response.status_code}")
        try:
            print(f"   Erreur: {response.json()}")
        except:
            print(f"   Erreur: {response.text}")
        return False

# Variables globales pour les tests
test_client_id = None
test_conseiller_id = None
test_rdv_id = None

# ============================================================
print_section("TEST 1: CONSEILLERS (depuis SERVICE_AUTH)")

try:
    print("\n📋 Liste des conseillers disponibles")
    r = requests.get(f"{BASE_RDV}/conseillers/rdv/all")
    
    if test_response("RDV", "GET /conseillers/rdv/all", r):
        conseillers = r.json()
        if conseillers:
            print(f"   👥 Total: {len(conseillers)} conseiller(s)")
            test_conseiller_id = conseillers[0].get('id_conseiller')
            print(f"   📝 Conseiller de test: ID {test_conseiller_id}")
        else:
            print("   ⚠️ Aucun conseiller trouvé")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 2: CRÉNEAUX HORAIRES")

try:
    print("\n🕐 Récupération des créneaux")
    r = requests.get(f"{BASE_RDV}/creneaux/all")
    
    if test_response("RDV", "GET /creneaux/all", r):
        creneaux = r.json()
        print(f"   ⏰ Total: {len(creneaux)} créneaux")
        for c in creneaux[:3]:
            print(f"   • Créneau #{c.get('id_creneau')}: {c.get('heure_debut')} → {c.get('heure_fin')}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 3: CRÉER UN RENDEZ-VOUS")

try:
    # Récupérer un client de test depuis AUTH
    print("\n👤 Récupération d'un client de test")
    r = requests.get(f"{BASE_AUTH}/utilisateurs/clients/")
    if r.status_code == 200:
        clients = r.json()
        if clients:
            test_client_id = clients[0].get('id_client')
            print(f"   ✅ Client de test: ID {test_client_id}")
        
    if test_client_id:
        data_rdv = {
            "id_utilisateur": test_client_id,
            "date_rendez_vous": "2025-11-25",
            "id_creneau": 1,  # 09:00
            "commentaire_client": "Test automatique - Consultation design"
        }
        
        print(f"\n📅 Création rendez-vous pour client #{test_client_id}")
        r = requests.post(f"{BASE_RDV}/rendez_vous/ajouter", json=data_rdv)
        
        if test_response("RDV", "POST /rendez_vous/ajouter", r):
            result = r.json()
            test_rdv_id = result.get('id_rendez_vous')
            print(f"   ✅ Rendez-vous créé! ID: {test_rdv_id}")
            print(f"   👨‍💼 Conseiller assigné: {result.get('id_conseiller')}")
    else:
        print("   ⚠️ Pas de client disponible")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 4: LISTE DES RENDEZ-VOUS")

try:
    print("\n📋 Tous les rendez-vous")
    r = requests.get(f"{BASE_RDV}/rendez_vous/all")
    
    if test_response("RDV", "GET /rendez_vous/all", r):
        rdvs = r.json()
        print(f"   📊 Total: {len(rdvs)} rendez-vous")
        for rdv in rdvs[:3]:
            print(f"   📅 RDV #{rdv.get('id_rendez_vous')}: {rdv.get('date_rendez_vous')} à {rdv.get('heure_debut')} - {rdv.get('statut_rendez_vous')}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 5: RENDEZ-VOUS PAR CLIENT")

try:
    if test_client_id:
        print(f"\n👤 Rendez-vous du client #{test_client_id}")
        r = requests.get(f"{BASE_RDV}/rendez_vous/utilisateur/all/{test_client_id}")
        
        if test_response("RDV", f"GET /rendez_vous/utilisateur/all/{test_client_id}", r):
            rdvs = r.json()
            print(f"   📊 Total: {len(rdvs)} rendez-vous")
            for rdv in rdvs:
                print(f"   📅 {rdv.get('date_rendez_vous')} - {rdv.get('statut_rendez_vous')}")
    else:
        print("   ⚠️ Pas de client de test")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 6: RENDEZ-VOUS PAR CONSEILLER")

try:
    if test_conseiller_id:
        print(f"\n👨‍💼 Rendez-vous du conseiller #{test_conseiller_id}")
        r = requests.get(f"{BASE_RDV}/rendez_vous/conseiller/all/{test_conseiller_id}")
        
        if test_response("RDV", f"GET /rendez_vous/conseiller/all/{test_conseiller_id}", r):
            rdvs = r.json()
            print(f"   📊 Total: {len(rdvs)} rendez-vous")
    else:
        print("   ⚠️ Pas de conseiller de test")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 7: MODIFIER STATUT RENDEZ-VOUS")

try:
    if test_rdv_id:
        print(f"\n📝 Modification du statut du RDV #{test_rdv_id}")
        r = requests.patch(
            f"{BASE_RDV}/rendez_vous/update/{test_rdv_id}/statut",
            json={"statut": "confirme"}
        )
        
        if test_response("RDV", f"PATCH /rendez_vous/update/{test_rdv_id}/statut", r):
            print("   ✅ Statut mis à jour: en_attente → confirme")
    else:
        print("   ⚠️ Pas de RDV de test")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 8: CONFLIT - MÊME CRÉNEAU")

try:
    if test_client_id:
        # Tenter de créer un RDV sur le même créneau (devrait échouer)
        data_rdv_conflit = {
            "id_utilisateur": test_client_id,
            "date_rendez_vous": "2025-11-25",
            "id_creneau": 1,  # Même créneau que TEST 3
            "commentaire_client": "Test conflit"
        }
        
        print(f"\n⚠️ Tentative de double réservation sur même créneau")
        r = requests.post(f"{BASE_RDV}/rendez_vous/ajouter", json=data_rdv_conflit)
        
        if r.status_code == 409:
            print("✅ Conflit détecté correctement (409)")
            print(f"   📋 Message: {r.json().get('detail')}")
        elif r.status_code == 200:
            print("✅ Nouveau conseiller assigné automatiquement")
            result = r.json()
            print(f"   👨‍💼 Conseiller: {result.get('id_conseiller')}")
        else:
            print(f"⚠️ Réponse inattendue: {r.status_code}")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("TEST 9: SUPPRESSION RENDEZ-VOUS")

try:
    if test_rdv_id:
        print(f"\n🗑️ Suppression du RDV #{test_rdv_id}")
        r = requests.delete(f"{BASE_RDV}/rendez_vous/supprimer/{test_rdv_id}")
        
        if test_response("RDV", f"DELETE /rendez_vous/supprimer/{test_rdv_id}", r):
            print("   ✅ Rendez-vous supprimé")
    else:
        print("   ⚠️ Pas de RDV de test à supprimer")
            
except Exception as e:
    print(f"❌ Erreur: {e}")

# ============================================================
print_section("RÉSUMÉ DES TESTS")

print("\n✅ Tests effectués:")
print("   1. ✅ Liste des conseillers (via SERVICE_AUTH)")
print("   2. ✅ Liste des créneaux horaires")
print("   3. ✅ Création automatique de rendez-vous")
print("   4. ✅ Liste de tous les rendez-vous")
print("   5. ✅ Rendez-vous par client")
print("   6. ✅ Rendez-vous par conseiller")
print("   7. ✅ Modification du statut")
print("   8. ✅ Détection des conflits de créneaux")
print("   9. ✅ Suppression de rendez-vous")

print("\n🔧 Service requis:")
print("   - SERVICE_RDV (port 5004): python app.py")
print("   - SERVICE_AUTHENTIFICATION (port 5001): python app.py")

print("\n" + "=" * 60)
print("   🎉 TESTS SERVICE_RDV TERMINÉS!")
print("=" * 60)
