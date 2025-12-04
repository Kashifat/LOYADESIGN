import mysql.connector

# Configuration
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",
    "database": "loya_design"
}

def verifier_et_creer_table():
    try:
        conn = mysql.connector.connect(**DB_CONFIG)
        cur = conn.cursor()
        
        # Vérifier si la table existe
        cur.execute("""
            SELECT COUNT(*) 
            FROM information_schema.tables 
            WHERE table_schema = 'loya_design' 
            AND table_name = 'paiements'
        """)
        
        existe = cur.fetchone()[0]
        
        if existe:
            print("✓ La table 'paiements' existe déjà.")
        else:
            print("⚠ La table 'paiements' n'existe pas. Création en cours...")
            
            # Créer la table
            cur.execute("""
                CREATE TABLE paiements (
                    id_paiement INT AUTO_INCREMENT PRIMARY KEY,
                    id_commande INT NOT NULL,
                    id_utilisateur INT,
                    montant DECIMAL(10, 2) NOT NULL,
                    devise VARCHAR(10) DEFAULT 'CAD',
                    statut ENUM('cree', 'capture', 'echoue') DEFAULT 'cree',
                    paypal_order_id VARCHAR(255),
                    paypal_capture_id VARCHAR(255),
                    date_paiement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                    INDEX idx_commande (id_commande),
                    INDEX idx_utilisateur (id_utilisateur),
                    INDEX idx_paypal_order (paypal_order_id)
                ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci
            """)
            conn.commit()
            print("✓ Table 'paiements' créée avec succès!")
        
        # Afficher la structure
        cur.execute("DESCRIBE paiements")
        print("\nStructure de la table 'paiements':")
        for row in cur.fetchall():
            print(f"  - {row[0]}: {row[1]}")
        
        cur.close()
        conn.close()
        
    except mysql.connector.Error as e:
        print(f"✗ Erreur MySQL: {e}")
    except Exception as e:
        print(f"✗ Erreur: {e}")

if __name__ == "__main__":
    verifier_et_creer_table()

