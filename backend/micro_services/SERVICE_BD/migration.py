"""
Migration : création de la table FAVORIS + insertion de données de test
"""

import mysql.connector

DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "loya_design",
    "charset": "utf8mb4"
}

def creer_table_favoris():
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()

    print("🔧 Création de la table FAVORIS...")

    try:
        cur.execute("""
            CREATE TABLE IF NOT EXISTS favoris (
                id_favori INT AUTO_INCREMENT PRIMARY KEY,
                id_client INT NOT NULL,
                id_produit INT NOT NULL,
                date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                FOREIGN KEY (id_client) REFERENCES clients(id_client) ON DELETE CASCADE,
                FOREIGN KEY (id_produit) REFERENCES produits(id_produit) ON DELETE CASCADE,
                UNIQUE KEY unique_favori (id_client, id_produit)
            ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
        """)
        print("✅ Table FAVORIS créée")

        conn.commit()

    except mysql.connector.Error as e:
        print("❌ ERREUR :", e)

    finally:
        cur.close()
        conn.close()


def inserer_favoris():
    conn = mysql.connector.connect(**DB_CONFIG)
    cur = conn.cursor()

    print("\n📝 Insertion des favoris...")

    favoris = [
        (1, 1),
        (1, 3),
        (2, 2),
        (3, 4),
        (5, 5),
    ]

    try:
        cur.executemany("""
            INSERT INTO favoris (id_client, id_produit)
            VALUES (%s, %s)
        """, favoris)

        conn.commit()
        print(f"✅ {len(favoris)} favoris insérés")

    except mysql.connector.Error as e:
        print("❌ ERREUR :", e)

    finally:
        cur.close()
        conn.close()


if __name__ == "__main__":
    print("=" * 55)
    print("🚀 MIGRATION TABLE FAVORIS – LOYADESIGN")
    print("=" * 55)

    creer_table_favoris()
    inserer_favoris()

    print("\n🎉 Migration terminée avec succès !")
