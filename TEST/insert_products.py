import mysql.connector
import sys

# Configuration de la base de données
db_config = {
    'host': 'localhost',
    'user': 'root',
    'password': '',  # Mettez votre mot de passe ici si nécessaire
    'database': 'noya_design_db'
}

# Liste des 25 produits à insérer
produits = [
    # MEUBLES DE SALON (8 produits)
    ('Canapé Moderne 3 Places', 'Canapé confortable en tissu gris avec pieds en bois, parfait pour le salon contemporain. Dimensions: 210x90x85cm', 1299.99, 'Meubles', 15, 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800', True),
    ('Fauteuil Scandinave', 'Fauteuil au design nordique avec accoudoirs en bois de chêne et coussin rembourré. Idéal pour la lecture.', 449.99, 'Meubles', 30, 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800', True),
    ('Table Basse Industrielle', 'Table basse en métal noir et bois massif, style loft industriel. 120x60x45cm', 389.99, 'Meubles', 20, 'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800', True),
    ('Bibliothèque Murale', 'Étagère murale à 5 niveaux en bois de chêne naturel. Capacité 150kg. 180x80x30cm', 599.99, 'Meubles', 12, 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800', True),
    ('Buffet Vintage', 'Meuble de rangement rétro avec 3 tiroirs et 2 portes. Finition noyer. 160x45x85cm', 899.99, 'Meubles', 8, 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800', True),
    ('Console d\'Entrée', 'Console élégante en marbre blanc et structure dorée. Parfaite pour l\'entrée. 110x35x80cm', 679.99, 'Meubles', 18, 'https://images.unsplash.com/photo-1617104678098-de229db51175?w=800', True),
    ('Tabouret de Bar Set de 2', 'Lot de 2 tabourets de bar réglables en hauteur, assise rembourrée gris anthracite', 259.99, 'Meubles', 25, 'https://images.unsplash.com/photo-1503602642458-232111445657?w=800', True),
    ('Bureau en L', 'Grand bureau d\'angle avec rangements intégrés. Idéal télétravail. 150x140x75cm', 749.99, 'Meubles', 10, 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800', True),
    
    # DÉCORATION (8 produits)
    ('Vase Céramique Artisanal', 'Vase fait main en céramique blanche avec motifs géométriques dorés. Hauteur 30cm', 89.99, 'Décoration', 45, 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800', True),
    ('Miroir Rond Doré', 'Grand miroir circulaire avec cadre en métal doré brossé. Diamètre 80cm', 199.99, 'Décoration', 22, 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=800', True),
    ('Set de 3 Cadres Photo', 'Ensemble de cadres photo en bois naturel (20x30cm, 15x20cm, 10x15cm)', 49.99, 'Décoration', 60, 'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800', True),
    ('Horloge Murale Design', 'Horloge murale silencieuse au design minimaliste. Mécanisme quartz. Ø40cm', 79.99, 'Décoration', 35, 'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800', True),
    ('Sculpture Abstraite', 'Sculpture moderne en résine noire et dorée. Pièce unique signée. H: 45cm', 159.99, 'Décoration', 15, 'https://images.unsplash.com/photo-1580910365203-a1e99809c57e?w=800', True),
    ('Plateau Décoratif Marbre', 'Plateau de service en marbre véritable avec poignées en laiton. 40x25cm', 119.99, 'Décoration', 28, 'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800', True),
    ('Bougeoirs Set de 3', 'Ensemble de bougeoirs en métal noir mat de différentes hauteurs (20, 25, 30cm)', 69.99, 'Décoration', 40, 'https://images.unsplash.com/photo-1602874801006-94c78fb88ce9?w=800', True),
    ('Panier Tressé Déco', 'Grand panier de rangement tressé en fibres naturelles avec anses. Ø45cm H:40cm', 54.99, 'Décoration', 50, 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800', True),
    
    # ÉCLAIRAGE (5 produits)
    ('Suspension LED Moderne', 'Luminaire suspendu LED avec variateur, design contemporain en aluminium noir', 229.99, 'Éclairage', 32, 'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800', True),
    ('Lampe de Table Tactile', 'Lampe de chevet avec contrôle tactile 3 intensités. Abat-jour en lin beige', 89.99, 'Éclairage', 55, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800', True),
    ('Lampadaire Arc', 'Grand lampadaire arqué en métal chromé avec abat-jour blanc. H: 200cm', 349.99, 'Éclairage', 18, 'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800', True),
    ('Guirlande LED Décorative', 'Guirlande lumineuse LED 5m avec 50 ampoules blanc chaud. Basse consommation', 34.99, 'Éclairage', 80, 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800', True),
    ('Applique Murale Design', 'Applique murale LED orientable en laiton brossé. Parfaite pour la lecture', 129.99, 'Éclairage', 42, 'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=800', True),
    
    # TEXTILES (4 produits)
    ('Coussin Velours Premium', 'Coussin décoratif en velours doux couleur bleu canard avec garnissage plumes. 45x45cm', 39.99, 'Textiles', 100, 'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800', True),
    ('Plaid Laine Mérinos', 'Couverture en pure laine mérinos, douce et chaude. Couleur gris chiné. 130x180cm', 119.99, 'Textiles', 45, 'https://images.unsplash.com/photo-1584720537666-1e02a0480c21?w=800', True),
    ('Tapis Berbère', 'Tapis style berbère tissé main en laine et coton. Motifs géométriques. 200x140cm', 399.99, 'Textiles', 16, 'https://images.unsplash.com/photo-1600166898405-da9535204843?w=800', True),
    ('Rideaux Occultants Set', 'Paire de rideaux occultants thermiques gris perle. Œillets inclus. 140x260cm', 89.99, 'Textiles', 38, 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800', True),
]

def insert_products():
    try:
        # Connexion à la base de données
        print("Connexion à la base de données...")
        conn = mysql.connector.connect(**db_config)
        cursor = conn.cursor()
        
        # Requête d'insertion
        query = """
        INSERT INTO produits (nom, description, prix, categorie, stock, image_url, actif)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
        """
        
        # Insertion des produits
        inserted = 0
        for produit in produits:
            try:
                cursor.execute(query, produit)
                inserted += 1
                print(f"✓ Produit ajouté: {produit[0]}")
            except mysql.connector.Error as err:
                print(f"✗ Erreur pour {produit[0]}: {err}")
        
        # Commit des changements
        conn.commit()
        
        # Vérification du nombre total de produits
        cursor.execute("SELECT COUNT(*) FROM produits")
        total = cursor.fetchone()[0]
        
        print(f"\n{'='*60}")
        print(f"✓ {inserted} produits insérés avec succès!")
        print(f"Total de produits dans la base: {total}")
        print(f"{'='*60}")
        
        # Fermeture
        cursor.close()
        conn.close()
        
    except mysql.connector.Error as err:
        print(f"Erreur de connexion: {err}")
        sys.exit(1)

if __name__ == "__main__":
    insert_products()
