"""
Test direct de connexion admin
"""
import sys
sys.path.append('micro_services/SERVICE_AUTHENTIFICATION')
from controller import connexion_auto

# Test avec les credentials admin
email = "admin1@loyadesign.com"
password = "admin123"

print(f"🔍 Test de connexion avec:")
print(f"   Email: {email}")
print(f"   Password: {password}")
print()

result = connexion_auto(email, password)

if result:
    print(f"✅ SUCCÈS!")
    print(f"   Type: {result['type']}")
    print(f"   User ID: {result['user'].get('id_admin') or result['user'].get('id_client') or result['user'].get('id_conseiller')}")
    print(f"   Nom: {result['user']['nom']} {result['user']['prenom']}")
    print(f"   Email: {result['user']['email']}")
else:
    print("❌ ÉCHEC - Identifiants incorrects")
    print()
    print("Essayons avec d'autres comptes:")
    
    test_accounts = [
        ("admin2@loyadesign.com", "admin123"),
        ("admin3@loyadesign.com", "admin123"),
    ]
    
    for test_email, test_pwd in test_accounts:
        result = connexion_auto(test_email, test_pwd)
        if result:
            print(f"   ✅ {test_email} / {test_pwd} - FONCTIONNE!")
        else:
            print(f"   ❌ {test_email} / {test_pwd} - échec")
