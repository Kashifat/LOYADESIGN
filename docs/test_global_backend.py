"""
Test global de tous les services backend (sauf RDV)
Exécute les tests de tous les services et affiche un rapport
"""

import subprocess
import time
from pathlib import Path

services_tests = [
    {
        "nom": "SERVICE_AUTHENTIFICATION",
        "port": 5001,
        "chemin": "SERVICE_AUTHENTIFICATION/test_service.py"
    },
    {
        "nom": "SERVICE_CATALOGUE",
        "port": 5002,
        "chemin": "SERVICE_CATALOGUE/test_service.py"
    },
    {
        "nom": "SERVICE_COMMANDES",
        "port": 5003,
        "chemin": "SERVICE_COMMANDES/test_service.py"
    },
    {
        "nom": "SERVICE_PAIEMENT",
        "port": 5005,
        "chemin": "SERVICE_PAIEMENT/test_service.py"
    }
]

def tester_service(service):
    """Teste un service individuel"""
    print(f"\n{'='*80}")
    print(f"🧪 TEST: {service['nom']} (port {service['port']})")
    print(f"{'='*80}")
    
    chemin_test = Path(__file__).parent / "micro_services" / service['chemin']
    
    if not chemin_test.exists():
        print(f"❌ Fichier de test non trouvé: {chemin_test}")
        return False
    
    try:
        result = subprocess.run(
            ["python", str(chemin_test)],
            capture_output=True,
            text=True,
            timeout=30
        )
        
        print(result.stdout)
        if result.stderr:
            print("ERREURS:", result.stderr)
        
        return result.returncode == 0
    
    except subprocess.TimeoutExpired:
        print(f"❌ Timeout: Le service {service['nom']} ne répond pas")
        return False
    except Exception as e:
        print(f"❌ Erreur: {e}")
        return False

def main():
    print("\n" + "🚀 " + "="*76)
    print("TEST GLOBAL DU BACKEND - TOUS LES SERVICES")
    print("="*80)
    print("""
⚠️  PRÉREQUIS:
   1. MySQL (XAMPP) est démarré
   2. Base 'loya_design' existe avec les données de test
   3. Tous les services sont démarrés sur leurs ports respectifs:
      - SERVICE_AUTHENTIFICATION: 5001
      - SERVICE_CATALOGUE: 5002
      - SERVICE_COMMANDES: 5003
      - SERVICE_PAIEMENT: 5005
      - GATEWAY: 9000
    """)
    
    input("Appuyez sur Entrée pour lancer les tests...")
    
    resultats = {}
    
    for service in services_tests:
        success = tester_service(service)
        resultats[service['nom']] = success
        time.sleep(1)
    
    print("\n" + "="*80)
    print("📊 RAPPORT FINAL")
    print("="*80)
    
    for service_nom, success in resultats.items():
        statut = "✅ SUCCÈS" if success else "❌ ÉCHEC"
        print(f"{service_nom:.<50} {statut}")
    
    total = len(resultats)
    reussis = sum(resultats.values())
    
    print(f"\n{'='*80}")
    print(f"Résultat global: {reussis}/{total} services OK")
    
    if reussis == total:
        print("🎉 TOUS LES SERVICES FONCTIONNENT CORRECTEMENT !")
    else:
        print("⚠️  Certains services ont des problèmes, vérifiez les logs ci-dessus")
    
    print("="*80)

if __name__ == "__main__":
    main()
