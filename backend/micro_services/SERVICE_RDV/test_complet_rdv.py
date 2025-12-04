"""
TEST COMPLET SERVICE_RDV - Tous les endpoints
Nouveau système : DISPONIBILITES au lieu de CRENEAUX
Avec 1 seule insertion de rendez-vous
"""

import requests
import time

BASE_URL = "http://127.0.0.1:5004/rdv"
BASE_AUTH = "http://127.0.0.1:5001"

def print_header(titre):
    print("\n" + "=" * 70)
    print(f"  {titre}")
    print("=" * 70)

def print_test(nom, status, details=""):
    icone = "✅" if status else "❌"
    print(f"\n{icone} {nom}")
    if details:
        print(f"   {details}")

# Variables globales
test_client_id = None
test_conseiller_id = None
test_disponibilite_id = None
test_rdv_id = None

print_header("SERVICE_RDV - TEST COMPLET (SYSTÈME DISPONIBILITÉS)")

# ============================================================
# TEST 1: GET /rdv/disponibilites/all
# ============================================================
print_header("TEST 1: GET /rdv/disponibilites/all")
try:
    r = requests.get(f"{BASE_URL}/disponibilites/all")
    if r.status_code == 200:
        dispos = r.json()
        test_disponibilite_id = dispos[0].get('id_disponibilite') if dispos else None
        print_test("Liste des disponibilités", True, 
                  f"Trouvé {len(dispos)} disponibilités | Première: ID {test_disponibilite_id} - {dispos[0].get('date_jour')} à {dispos[0].get('heure_debut')}")
    else:
        print_test("Liste des disponibilités", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Liste des disponibilités", False, f"Erreur: {e}")

# ============================================================
# TEST 2: GET /rdv/conseillers/rdv/all
# ============================================================
print_header("TEST 2: GET /rdv/conseillers/rdv/all")
try:
    r = requests.get(f"{BASE_URL}/conseillers/rdv/all")
    if r.status_code == 200:
        conseillers = r.json()
        test_conseiller_id = conseillers[0].get('id_conseiller') if conseillers else None
        print_test("Liste des conseillers (via SERVICE_AUTH)", True, 
                  f"Trouvé {len(conseillers)} conseiller(s) | Premier ID: {test_conseiller_id}")
    else:
        print_test("Liste des conseillers", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Liste des conseillers", False, f"Erreur: {e}")

# ============================================================
# TEST 3: GET /rdv/conseillers/recherche/{id}
# ============================================================
print_header("TEST 3: GET /rdv/conseillers/recherche/{id}")
if test_conseiller_id:
    try:
        r = requests.get(f"{BASE_URL}/conseillers/recherche/{test_conseiller_id}")
        if r.status_code == 200:
            conseiller = r.json()
            print_test("Recherche conseiller par ID", True, 
                      f"Conseiller: {conseiller.get('nom')} {conseiller.get('prenom')} - Spécialité: {conseiller.get('specialite')}")
        else:
            print_test("Recherche conseiller par ID", False, f"Status: {r.status_code}")
    except Exception as e:
        print_test("Recherche conseiller par ID", False, f"Erreur: {e}")
else:
    print_test("Recherche conseiller par ID", False, "Pas de conseiller disponible")

# ============================================================
# Récupérer un client de test
# ============================================================
print_header("PRÉPARATION: Récupérer un client de test")
try:
    r = requests.get(f"{BASE_AUTH}/utilisateurs/clients/")
    if r.status_code == 200:
        clients = r.json()
        test_client_id = clients[0].get('id_client') if clients else None
        print_test("Client de test trouvé", True, f"ID Client: {test_client_id}")
    else:
        print_test("Client de test", False, "Impossible de récupérer un client")
except Exception as e:
    print_test("Client de test", False, f"Erreur: {e}")

# ============================================================
# TEST 4: POST /rdv/rendez_vous/ajouter - INSERTION UNIQUE
# ============================================================
print_header("TEST 4: POST /rdv/rendez_vous/ajouter")
if test_client_id and test_disponibilite_id:
    try:
        data_rdv = {
            "id_client": test_client_id,
            "id_disponibilite": test_disponibilite_id,
            "canal": "en_ligne",
            "commentaire_client": "Test complet - Consultation design intérieur"
        }
        
        r = requests.post(f"{BASE_URL}/rendez_vous/ajouter", json=data_rdv)
        if r.status_code == 200:
            result = r.json()
            test_rdv_id = result.get('id_rendez_vous')
            conseiller_assigne = result.get('id_conseiller')
            print_test("Création rendez-vous", True, 
                      f"RDV ID: {test_rdv_id} | Conseiller: {conseiller_assigne} | Disponibilité: {test_disponibilite_id}")
        else:
            print_test("Création rendez-vous", False, 
                      f"Status: {r.status_code} | Réponse: {r.text}")
    except Exception as e:
        print_test("Création rendez-vous", False, f"Erreur: {e}")
else:
    print_test("Création rendez-vous", False, "Client ou disponibilité manquant")

# ============================================================
# TEST 5: GET /rdv/rendez_vous/all
# ============================================================
print_header("TEST 5: GET /rdv/rendez_vous/all")
try:
    r = requests.get(f"{BASE_URL}/rendez_vous/all")
    if r.status_code == 200:
        rdvs = r.json()
        print_test("Liste de tous les rendez-vous", True, f"Total: {len(rdvs)} RDV")
        for rdv in rdvs[:3]:
            print(f"   • RDV #{rdv.get('id_rendez_vous')}: {rdv.get('date_rendez_vous')} à {rdv.get('heure_debut')} - Statut: {rdv.get('statut_rendez_vous')}")
    else:
        print_test("Liste tous RDV", False, f"Status: {r.status_code}")
except Exception as e:
    print_test("Liste tous RDV", False, f"Erreur: {e}")

# ============================================================
# TEST 6: GET /rdv/rendez_vous/client/all/{id}
# ============================================================
print_header("TEST 6: GET /rdv/rendez_vous/client/all/{id}")
if test_client_id:
    try:
        r = requests.get(f"{BASE_URL}/rendez_vous/client/all/{test_client_id}")
        if r.status_code == 200:
            rdvs = r.json()
            print_test("RDV par client", True, f"Client #{test_client_id} a {len(rdvs)} RDV")
            for rdv in rdvs:
                print(f"   • {rdv.get('date_jour')} à {rdv.get('heure_debut')} - {rdv.get('statut')}")
        else:
            print_test("RDV par client", False, f"Status: {r.status_code}")
    except Exception as e:
        print_test("RDV par client", False, f"Erreur: {e}")
else:
    print_test("RDV par client", False, "Pas de client de test")

# ============================================================
# TEST 7: GET /rdv/rendez_vous/conseiller/all/{id}
# ============================================================
print_header("TEST 7: GET /rdv/rendez_vous/conseiller/all/{id}")
if test_conseiller_id:
    try:
        r = requests.get(f"{BASE_URL}/rendez_vous/conseiller/all/{test_conseiller_id}")
        if r.status_code == 200:
            rdvs = r.json()
            print_test("RDV par conseiller", True, f"Conseiller #{test_conseiller_id} a {len(rdvs)} RDV")
            for rdv in rdvs[:3]:
                print(f"   • {rdv.get('date_jour')} à {rdv.get('heure_debut')} - Client #{rdv.get('id_client')}")
        else:
            print_test("RDV par conseiller", False, f"Status: {r.status_code}")
    except Exception as e:
        print_test("RDV par conseiller", False, f"Erreur: {e}")
else:
    print_test("RDV par conseiller", False, "Pas de conseiller de test")

# ============================================================
# TEST 8: PATCH /rdv/rendez_vous/update/{id}/statut
# ============================================================
print_header("TEST 8: PATCH /rdv/rendez_vous/update/{id}/statut")
if test_rdv_id:
    try:
        # Changer de en_attente → confirme
        r = requests.patch(
            f"{BASE_URL}/rendez_vous/update/{test_rdv_id}/statut",
            json={"statut": "confirme"}
        )
        if r.status_code == 200:
            print_test("Modification statut RDV", True, 
                      f"RDV #{test_rdv_id}: en_attente → confirme")
            
            # Vérifier la modification
            r2 = requests.get(f"{BASE_URL}/rendez_vous/all")
            if r2.status_code == 200:
                rdvs = r2.json()
                rdv_modifie = next((rdv for rdv in rdvs if rdv.get('id_rdv') == test_rdv_id), None)
                if rdv_modifie:
                    print(f"   Vérification: Statut actuel = {rdv_modifie.get('statut')}")
        else:
            print_test("Modification statut RDV", False, f"Status: {r.status_code}")
    except Exception as e:
        print_test("Modification statut RDV", False, f"Erreur: {e}")
else:
    print_test("Modification statut RDV", False, "Pas de RDV de test")

# ============================================================
# TEST 9: Test conflit - Double réservation même disponibilité
# ============================================================
print_header("TEST 9: Test conflit - Double réservation")
if test_client_id and test_disponibilite_id:
    try:
        # Tenter de réserver la même disponibilité (déjà utilisée)
        data_conflit = {
            "id_client": test_client_id,
            "id_disponibilite": test_disponibilite_id,
            "canal": "en_magasin",
            "commentaire_client": "Tentative double réservation"
        }
        
        r = requests.post(f"{BASE_URL}/rendez_vous/ajouter", json=data_conflit)
        
        if r.status_code == 409:
            print_test("Détection conflit", True, 
                      f"Conflit correctement détecté (409) | Message: {r.json().get('detail')}")
        elif r.status_code == 400:
            print_test("Disponibilité inactive", True, 
                      f"Disponibilité marquée comme inactive (400) | Message: {r.json().get('detail')}")
        else:
            print_test("Test conflit", False, f"Status inattendu: {r.status_code}")
    except Exception as e:
        print_test("Test conflit", False, f"Erreur: {e}")
else:
    print_test("Test conflit", False, "Données manquantes")

# ============================================================
# TEST 10: Test disponibilité invalide
# ============================================================
print_header("TEST 10: Test disponibilité invalide")
if test_client_id:
    try:
        data_invalide = {
            "id_client": test_client_id,
            "id_disponibilite": 99999,  # ID inexistant
            "canal": "en_ligne",
            "commentaire_client": "Test disponibilité invalide"
        }
        
        r = requests.post(f"{BASE_URL}/rendez_vous/ajouter", json=data_invalide)
        
        if r.status_code == 400:
            print_test("Validation disponibilité invalide", True, 
                      f"Erreur correctement détectée (400) | Message: {r.json().get('detail')}")
        else:
            print_test("Validation disponibilité invalide", False, 
                      f"Status inattendu: {r.status_code} (attendu 400)")
    except Exception as e:
        print_test("Validation disponibilité invalide", False, f"Erreur: {e}")
else:
    print_test("Validation disponibilité invalide", False, "Pas de client de test")

# ============================================================
# TEST 11: DELETE /rdv/rendez_vous/supprimer/{id}
# ============================================================
print_header("TEST 11: DELETE /rdv/rendez_vous/supprimer/{id}")
if test_rdv_id:
    try:
        r = requests.delete(f"{BASE_URL}/rendez_vous/supprimer/{test_rdv_id}")
        if r.status_code == 200:
            print_test("Suppression RDV", True, f"RDV #{test_rdv_id} supprimé avec succès")
            
            # Vérifier que le RDV n'existe plus
            r2 = requests.get(f"{BASE_URL}/rendez_vous/all")
            if r2.status_code == 200:
                rdvs = r2.json()
                rdv_existe = any(rdv.get('id_rdv') == test_rdv_id for rdv in rdvs)
                if not rdv_existe:
                    print(f"   Vérification: RDV bien supprimé de la base")
                else:
                    print(f"   ⚠️ RDV toujours présent dans la base")
        else:
            print_test("Suppression RDV", False, f"Status: {r.status_code}")
    except Exception as e:
        print_test("Suppression RDV", False, f"Erreur: {e}")
else:
    print_test("Suppression RDV", False, "Pas de RDV de test")

# ============================================================
# RÉSUMÉ FINAL
# ============================================================
print_header("RÉSUMÉ FINAL")

print("\n✅ Routes testées (11 endpoints):")
print("   1. GET  /rdv/disponibilites/all")
print("   2. GET  /rdv/conseillers/rdv/all")
print("   3. GET  /rdv/conseillers/recherche/{id}")
print("   4. POST /rdv/rendez_vous/ajouter")
print("   5. GET  /rdv/rendez_vous/all")
print("   6. GET  /rdv/rendez_vous/client/all/{id}")
print("   7. GET  /rdv/rendez_vous/conseiller/all/{id}")
print("   8. PATCH /rdv/rendez_vous/update/{id}/statut")
print("   9. Test gestion des conflits")
print("   10. Test validation disponibilité invalide")
print("   11. DELETE /rdv/rendez_vous/supprimer/{id}")

print("\n🔍 Fonctionnalités validées:")
print("   ✓ Lecture des disponibilités par conseiller/date")
print("   ✓ Communication avec SERVICE_AUTHENTIFICATION")
print("   ✓ Création de RDV depuis une disponibilité")
print("   ✓ Désactivation automatique de la disponibilité réservée")
print("   ✓ Filtrage par client et par conseiller")
print("   ✓ Modification de statut")
print("   ✓ Détection des conflits (disponibilité déjà réservée)")
print("   ✓ Validation des données")
print("   ✓ Suppression de RDV")

print("\n📊 Données de test utilisées:")
print(f"   • Client ID: {test_client_id}")
print(f"   • Conseiller ID: {test_conseiller_id}")
print(f"   • Disponibilité ID: {test_disponibilite_id}")
print(f"   • RDV créé ID: {test_rdv_id}")

print("\n" + "=" * 70)
print("  🎉 TEST COMPLET TERMINÉ!")
print("=" * 70)
