"""
Script pour créer un conseiller de test et des rendez-vous
"""
import mysql.connector
from mysql.connector import Error
import bcrypt

def get_connection():
    """Connexion à la base de données"""
    return mysql.connector.connect(
        host='localhost',
        user='root',
        password='',
        database='loya_design'
    )

def creer_conseiller_test():
    """Créer un conseiller de test"""
    try:
        conn = get_connection()
        cur = conn.cursor()
        
        # Hash du mot de passe
        password = "conseiller123"
        hashed = bcrypt.hashpw(password.encode('utf-8'), bcrypt.gensalt())
        
        # Insérer le conseiller
        cur.execute("""
            INSERT INTO conseillers 
            (nom, prenom, email, mot_de_passe, specialite, telephone, actif, role)
            VALUES (%s, %s, %s, %s, %s, %s, %s, %s)
        """, (
            "Dupont",
            "Marie",
            "marie.dupont@loyadesign.com",
            hashed.decode('utf-8'),
            "Design d'intérieur moderne",
            "0601020304",
            1,
            "conseiller"
        ))
        
        conn.commit()
        id_conseiller = cur.lastrowid
        
        print(f"✅ Conseiller créé avec succès!")
        print(f"   ID: {id_conseiller}")
        print(f"   Email: marie.dupont@loyadesign.com")
        print(f"   Mot de passe: conseiller123")
        
        cur.close()
        conn.close()
        return id_conseiller
        
    except Error as e:
        print(f"❌ Erreur: {e}")
        return None

def creer_rendez_vous_test(id_conseiller):
    """Créer des rendez-vous de test"""
    try:
        conn = get_connection()
        cur = conn.cursor()
        
        # Vérifier qu'il y a des clients
        cur.execute("SELECT id_client FROM clients LIMIT 3")
        clients = cur.fetchall()
        
        if not clients:
            print("⚠️ Aucun client trouvé. Créez d'abord des clients.")
            return
        
        rendez_vous = [
            {
                'id_client': clients[0][0],
                'date_rdv': '2025-11-25 10:00:00',
                'duree': 60,
                'canal': 'en_ligne',
                'statut': 'en_attente',
                'commentaire': 'Consultation pour rénovation salon'
            },
            {
                'id_client': clients[1][0] if len(clients) > 1 else clients[0][0],
                'date_rdv': '2025-11-26 14:30:00',
                'duree': 90,
                'canal': 'en_magasin',
                'statut': 'en_attente',
                'commentaire': 'Choix des matériaux pour cuisine'
            },
            {
                'id_client': clients[2][0] if len(clients) > 2 else clients[0][0],
                'date_rdv': '2025-11-24 16:00:00',
                'duree': 45,
                'canal': 'en_ligne',
                'statut': 'confirme',
                'commentaire': 'Suivi projet chambre'
            }
        ]
        
        for rdv in rendez_vous:
            cur.execute("""
                INSERT INTO rendez_vous 
                (id_client, id_conseiller, date_rdv, duree, canal, statut, commentaire_client)
                VALUES (%s, %s, %s, %s, %s, %s, %s)
            """, (
                rdv['id_client'],
                id_conseiller,
                rdv['date_rdv'],
                rdv['duree'],
                rdv['canal'],
                rdv['statut'],
                rdv['commentaire']
            ))
        
        conn.commit()
        print(f"✅ {len(rendez_vous)} rendez-vous créés avec succès!")
        
        cur.close()
        conn.close()
        
    except Error as e:
        print(f"❌ Erreur: {e}")

if __name__ == "__main__":
    print("=" * 50)
    print("Création d'un conseiller et de rendez-vous de test")
    print("=" * 50)
    
    # Créer le conseiller
    id_conseiller = creer_conseiller_test()
    
    if id_conseiller:
        print("\n")
        # Créer les rendez-vous
        creer_rendez_vous_test(id_conseiller)
    
    print("\n" + "=" * 50)
    print("Terminé!")
    print("=" * 50)
