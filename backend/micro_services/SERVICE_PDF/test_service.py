"""
Script de test pour le Service PDF
"""
import requests
import json

BASE_URL = "http://127.0.0.1:5006/pdf"

def test_health():
    """Test de vérification de santé"""
    print("\n=== Test Health Check ===")
    response = requests.get(f"{BASE_URL}/health")
    print(f"Status: {response.status_code}")
    print(f"Response: {response.json()}")

def test_generer_pdf():
    """Test de génération de PDF"""
    print("\n=== Test Génération PDF ===")
    
    data = {
        "id_rdv": 1,
        "formulaire": {
            "styles_preferes": ["Moderne", "Minimaliste", "Scandinave"],
            "couleurs_preferees": ["Blanc", "Gris clair", "Bleu marine", "Bois naturel"],
            "budget_min": 5000,
            "budget_max": 15000,
            "pieces_concernees": ["Salon", "Cuisine", "Salle à manger"],
            "description_projet": "Je souhaite réaménager mon espace de vie principal en créant un espace ouvert et lumineux. L'objectif est de moderniser l'ensemble tout en gardant une atmosphère chaleureuse et accueillante.",
            "inspirations": "J'aime beaucoup le style scandinave avec ses lignes épurées et ses tons neutres. Je m'inspire également des designs japonais pour leur simplicité et leur fonctionnalité.",
            "contraintes": "Le plafond est assez bas (2,40m) donc je privilégie les meubles bas. J'ai aussi un chat donc il faut des matériaux résistants aux griffures.",
            "priorites": "1. Optimiser l'espace de rangement\n2. Créer plus de luminosité\n3. Avoir un coin bureau fonctionnel\n4. Budget respecté"
        }
    }
    
    response = requests.post(f"{BASE_URL}/generer", json=data)
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")
    
    if response.status_code == 200:
        return response.json().get('id_document')
    return None

def test_obtenir_document(id_document):
    """Test de récupération d'un document"""
    print(f"\n=== Test Obtenir Document {id_document} ===")
    response = requests.get(f"{BASE_URL}/document/{id_document}")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")

def test_lister_pdfs_rdv(id_rdv):
    """Test de listage des PDFs d'un RDV"""
    print(f"\n=== Test Lister PDFs du RDV {id_rdv} ===")
    response = requests.get(f"{BASE_URL}/rdv/{id_rdv}")
    print(f"Status: {response.status_code}")
    print(f"Response: {json.dumps(response.json(), indent=2, ensure_ascii=False)}")

if __name__ == "__main__":
    print("🧪 Tests du SERVICE_PDF")
    print("=" * 50)
    
    # Test 1: Health check
    test_health()
    
    # Test 2: Générer un PDF
    id_document = test_generer_pdf()
    
    # Test 3: Obtenir les infos du document
    if id_document:
        test_obtenir_document(id_document)
    
    # Test 4: Lister les PDFs d'un RDV
    test_lister_pdfs_rdv(1)
    
    print("\n✅ Tests terminés")
