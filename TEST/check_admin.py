"""
Vérifier les administrateurs dans la base de données
"""
import mysql.connector
import sys
sys.path.append('micro_services/SERVICE_AUTHENTIFICATION')
from config import hash_pass, verify_pass

# Connexion à la base de données
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='loya_design'
)
cur = conn.cursor(dictionary=True)

print("=== Administrateurs dans la base ===\n")
cur.execute("SELECT * FROM administrateurs")
admins = cur.fetchall()

if not admins:
    print("❌ Aucun administrateur trouvé")
    print("\n🔧 Création d'un administrateur de test...")
    
    # Créer un admin de test
    email = "admin@loya.com"
    password = "admin123"
    password_hash = hash_pass(password)
    
    cur.execute("""
        INSERT INTO administrateurs (nom, prenom, email, mot_de_passe, role)
        VALUES (%s, %s, %s, %s, %s)
    """, ("Admin", "Test", email, password_hash, "admin"))
    conn.commit()
    
    print(f"✅ Admin créé:")
    print(f"   Email: {email}")
    print(f"   Mot de passe: {password}")
else:
    for admin in admins:
        print(f"ID: {admin['id_admin']}")
        print(f"Nom: {admin['nom']} {admin['prenom']}")
        print(f"Email: {admin['email']}")
        print(f"Role: {admin['role']}")
        print(f"Hash MDP: {admin['mot_de_passe'][:50]}...")
        
        # Tester avec un mot de passe commun
        test_passwords = ["admin", "admin123", "password", "123456"]
        print("\n🔍 Test de mots de passe courants:")
        for pwd in test_passwords:
            if verify_pass(pwd, admin['mot_de_passe']):
                print(f"   ✅ Le mot de passe '{pwd}' fonctionne!")
            else:
                print(f"   ❌ '{pwd}' ne fonctionne pas")
        print("-" * 60)

conn.close()
