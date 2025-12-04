"""
Script pour insérer des données de test dans la base MySQL loya_design
À exécuter APRÈS avoir créé la base et les tables avec loya_design.sql
"""

import mysql.connector
import bcrypt

# ---------------------------------------------------
# Configuration MySQL (adapter si besoin)
# ---------------------------------------------------
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",          # mets ton mot de passe MySQL si tu en as un
    "database": "loya_design",
    "charset": "utf8mb4"
}

# ---------------------------------------------------
# Utilitaires
# ---------------------------------------------------
def hash_password(password: str) -> str:
    """Hasher un mot de passe avec bcrypt."""
    salt = bcrypt.gensalt()
    return bcrypt.hashpw(password.encode("utf-8"), salt).decode("utf-8")


def inserer_donnees():
    """Insérer les données de test dans toutes les tables."""
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()

    print("=" * 60)
    print("🚀 INSERTION DES DONNÉES DE TEST DANS loya_design")
    print("=" * 60)

    try:
        # ==================================================
        # 1. CLIENTS
        # ==================================================
        print("\n📝 Insertion des clients...")
        clients = [
            ("Diallo",  "Aïcha",    "aicha@example.com",   hash_password("password123"), "5141111111", "123 Rue Sherbrooke Ouest, Montréal"),
            ("Kouassi", "Marc",     "marc@example.com",    hash_password("password123"), "5142222222", "45 Boulevard Saint-Laurent, Montréal"),
            ("Nguyen",  "Linh",     "linh@example.com",    hash_password("password123"), "4383333333", "78 Rue Sainte-Catherine Est, Montréal"),
            ("Smith",   "Chloe",    "chloe@example.com",   hash_password("password123"), "4384444444", "10 Avenue du Parc, Montréal"),
            ("Ologny",  "Kashifat", "kashi@example.com",   hash_password("password123"), "5145555555", "2500 Rue Décor Intérieur, Montréal"),
        ]

        cur.executemany("""
            INSERT INTO clients (nom, prenom, email, mot_de_passe, telephone, adresse)
            VALUES (%s, %s, %s, %s, %s, %s)
        """, clients)
        print(f"   ✅ {len(clients)} clients insérés")

        # ==================================================
        # 2. ADMINISTRATEURS
        # ==================================================
        print("\n📝 Insertion des administrateurs...")
        admins = [
            ("Admin", "Principal", "admin1@loyadesign.com",  hash_password("admin123"), "superadmin"),
            ("Admin", "Catalogue", "admin2@loyadesign.com",  hash_password("admin123"), "catalogue"),
            ("Admin", "Commande",  "admin3@loyadesign.com",  hash_password("admin123"), "commande"),
            ("Admin", "Support",   "admin4@loyadesign.com",  hash_password("admin123"), "support"),
            ("Admin", "Paiement",  "admin5@loyadesign.com",  hash_password("admin123"), "paiement"),
        ]

        cur.executemany("""
            INSERT INTO administrateurs (nom, prenom, email, mot_de_passe, role)
            VALUES (%s, %s, %s, %s, %s)
        """, admins)
        print(f"   ✅ {len(admins)} administrateurs insérés")

        # ==================================================
        # 3. CONSEILLERS
        # ==================================================
        print("\n📝 Insertion des conseillers...")
        conseillers = [
            ("Benali",    "Sara",    "sara.conseil@loya.com",   hash_password("conseiller123"), "Salon & séjour",        "5146000001", 1),
            ("Lamarre",   "Julie",   "julie.conseil@loya.com",  hash_password("conseiller123"), "Chambre & literie",     "5146000002", 1),
            ("Morel",     "Antoine", "antoine.conseil@loya.com",hash_password("conseiller123"), "Salle de bain",         "5146000003", 1),
            ("Tremblay",  "Émilie",  "emilie.conseil@loya.com", hash_password("conseiller123"), "Plancher & carrelage",  "5146000004", 1),
            ("Fernandez", "Luis",    "luis.conseil@loya.com",   hash_password("conseiller123"), "Décoration murale",     "5146000005", 1),
        ]

        cur.executemany("""
            INSERT INTO conseillers (nom, prenom, email, mot_de_passe, specialite, telephone, actif)
            VALUES (%s, %s, %s, %s, %s, %s, %s)
        """, conseillers)
        print(f"   ✅ {len(conseillers)} conseillers insérés")

        # ==================================================
        # 4. CATÉGORIES
        # ==================================================
        print("\n📝 Insertion des catégories...")
        categories = [
            ("Meuble",),
            ("Accessoire",),
            ("Carrelage",),
            ("Papier peint",),
            ("Plancher",),
        ]

        cur.executemany("""
            INSERT INTO categories (nom)
            VALUES (%s)
        """, categories)
        print(f"   ✅ {len(categories)} catégories insérées")

        # ==================================================
        # 5. PRODUITS (avec URLs d’images réelles)
        # ==================================================
        print("\n📝 Insertion des produits...")
        produits = [
            # Meuble (id_categorie = 1)
            (1, "Canapé moderne 2 pièces gris", 899.99, 10,
             "https://i5.walmartimages.com/asr/6cb60d7b-4661-4d80-a462-06405d4953b9.188d6ac0b8b9f9fe2ce65379e7d4e25a.jpeg"),
            # Accessoire (id_categorie = 2)
            (2, "Vase décoratif blanc 24 pouces", 59.99, 30,
             "https://images.thdstatic.com/productImages/90482a95-03d7-4593-be72-9a102e5362f5/svn/white-ceramic-vases-hd-7563-64_600.jpg"),
            # Carrelage (id_categorie = 3)
            (3, "Carrelage effet marbre 60x120 cm", 39.99, 200,
             "https://i.ebayimg.com/images/g/H~0AAOSw~lxjUjJE/s-l1200.webp"),
            # Papier peint (id_categorie = 4)
            (4, "Papier peint rayures noir et beige", 29.99, 150,
             "https://m.media-amazon.com/images/I/81GI9ZTSdDL._AC_SL1500_.jpg"),
            # Plancher (id_categorie = 5)
            (5, "Plancher chêne français Solana", 79.99, 120,
             "https://images.thdstatic.com/productImages/41d31ac4-fbb6-40e7-ad49-a9bdb48b5bd8/svn/solana-french-oak-multi-width-hardwood-samples-hdmst-796431-41_600.jpg"),
        ]

        cur.executemany("""
            INSERT INTO produits (id_categorie, nom, prix, stock, image_url)
            VALUES (%s, %s, %s, %s, %s)
        """, produits)
        print(f"   ✅ {len(produits)} produits insérés")

        # ==================================================
        # 6. PANIERS (1 panier par client)
        # ==================================================
        print("\n📝 Insertion des paniers...")
        paniers = [
            (1,),
            (2,),
            (3,),
            (4,),
            (5,),
        ]

        cur.executemany("""
            INSERT INTO paniers (id_client)
            VALUES (%s)
        """, paniers)
        print(f"   ✅ {len(paniers)} paniers insérés")

        # ==================================================
        # 7. PANIER_ITEMS
        # ==================================================
        print("\n📝 Insertion des items de panier...")
        panier_items = [
            (1, 1, 1),  # panier 1 : 1 canapé
            (2, 2, 2),  # panier 2 : 2 vases
            (3, 3, 8),  # panier 3 : 8 carrelages
            (4, 4, 3),  # panier 4 : 3 rouleaux papier peint
            (5, 5, 5),  # panier 5 : 5 boîtes de plancher
        ]

        cur.executemany("""
            INSERT INTO panier_items (id_panier, id_produit, quantite)
            VALUES (%s, %s, %s)
        """, panier_items)
        print(f"   ✅ {len(panier_items)} items de panier insérés")

        # ==================================================
        # 8. COMMANDES
        # ==================================================
        print("\n📝 Insertion des commandes...")
        commandes = [
            (1, 899.99, "payee"),       # client 1
            (2, 119.98, "payee"),       # client 2
            (3, 399.90, "payee"),       # client 3
            (4, 119.96, "en_attente"),  # client 4
            (5, 559.93, "payee"),       # client 5
        ]

        cur.executemany("""
            INSERT INTO commandes (id_client, montant_total, statut)
            VALUES (%s, %s, %s)
        """, commandes)
        print(f"   ✅ {len(commandes)} commandes insérées")

        # ==================================================
        # 9. COMMANDE_ITEMS
        # ==================================================
        print("\n📝 Insertion des items de commande...")
        commande_items = [
            (1, 1, 1, 899.99),  # commande 1 : 1 canapé
            (2, 2, 2, 59.99),   # commande 2 : 2 vases
            (3, 3, 10, 39.99),  # commande 3 : 10 carrelages
            (4, 4, 4, 29.99),   # commande 4 : 4 rouleaux papier peint
            (5, 5, 7, 79.99),   # commande 5 : 7 boîtes de plancher
        ]

        cur.executemany("""
            INSERT INTO commande_items (id_commande, id_produit, quantite, prix_unitaire)
            VALUES (%s, %s, %s, %s)
        """, commande_items)
        print(f"   ✅ {len(commande_items)} items de commande insérés")

        # ==================================================
        # 10. PAIEMENTS
        # ==================================================
        print("\n📝 Insertion des paiements...")
        paiements = [
            (1, 899.99, "PayPal", "reussi",    "TXN-LOYA-0001"),
            (2, 119.98, "Carte",  "reussi",    "TXN-LOYA-0002"),
            (3, 399.90, "Carte",  "reussi",    "TXN-LOYA-0003"),
            (4, 119.96, "PayPal", "en_attente","TXN-LOYA-0004"),
            (5, 559.93, "Carte",  "reussi",    "TXN-LOYA-0005"),
        ]

        cur.executemany("""
            INSERT INTO paiements (id_commande, montant, mode_paiement, statut, transaction_id)
            VALUES (%s, %s, %s, %s, %s)
        """, paiements)
        print(f"   ✅ {len(paiements)} paiements insérés")

        # --------------------------------------------------
        # Commit
        # --------------------------------------------------
        conn.commit()

        print("\n" + "=" * 60)
        print("✅ TOUTES LES DONNÉES DE TEST ONT ÉTÉ INSÉRÉES AVEC SUCCÈS !")
        print("=" * 60)
        print(f"""
📊 RÉSUMÉ :
   - {len(clients)} clients
   - {len(admins)} administrateurs
   - {len(conseillers)} conseillers
   - {len(categories)} catégories
   - {len(produits)} produits
   - {len(paniers)} paniers
   - {len(panier_items)} items de panier
   - {len(commandes)} commandes
   - {len(commande_items)} items de commande
   - {len(paiements)} paiements

🔑 IDENTIFIANTS DE TEST :
   Client     : aicha@example.com / password123
   Admin      : admin1@loyadesign.com / admin123
   Conseiller : sara.conseil@loya.com / conseiller123
        """)

    except mysql.connector.Error as e:
        print("\n❌ ERREUR MySQL :", e)
        conn.rollback()
    finally:
        cur.close()
        conn.close()
        print("\n🔚 Connexion MySQL fermée.")


if __name__ == "__main__":
    inserer_donnees()
