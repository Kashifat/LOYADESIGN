"""
Test rapide pour vérifier la création de commande avec items
"""
import mysql.connector

# Connexion à la base de données
conn = mysql.connector.connect(
    host='localhost',
    user='root',
    password='',
    database='loya_design'
)
cur = conn.cursor(dictionary=True)

# Vérifier la structure de la table commande_items
print("=== Structure de la table commande_items ===")
cur.execute("DESCRIBE commande_items")
columns = cur.fetchall()
for col in columns:
    print(f"{col['Field']}: {col['Type']}")

# Vérifier les données existantes
print("\n=== Données dans commande_items ===")
cur.execute("""
    SELECT 
        ci.id_item_commande,
        ci.id_commande,
        ci.id_produit,
        ci.quantite,
        ci.prix_unitaire,
        (ci.quantite * ci.prix_unitaire) as sous_total,
        p.nom as nom_produit
    FROM commande_items ci
    LEFT JOIN produits p ON ci.id_produit = p.id_produit
    ORDER BY ci.id_commande DESC
    LIMIT 10
""")
items = cur.fetchall()
for item in items:
    print(f"ID: {item['id_item_commande']}, Commande: {item['id_commande']}, "
          f"Produit: {item['nom_produit']}, Qté: {item['quantite']}, "
          f"Prix: {item['prix_unitaire']:.2f}, Sous-total: {item['sous_total']:.2f}")

# Vérifier les dernières commandes
print("\n=== Dernières commandes ===")
cur.execute("""
    SELECT 
        c.id_commande,
        c.id_client,
        c.montant_total,
        c.statut,
        c.date_commande,
        COUNT(ci.id_item_commande) as nb_items
    FROM commandes c
    LEFT JOIN commande_items ci ON c.id_commande = ci.id_commande
    GROUP BY c.id_commande
    ORDER BY c.date_commande DESC
    LIMIT 10
""")
commandes = cur.fetchall()
for cmd in commandes:
    print(f"Commande #{cmd['id_commande']}: {cmd['montant_total']:.2f} $ CAD, "
          f"Statut: {cmd['statut']}, Items: {cmd['nb_items']}")

conn.close()
print("\n✅ Test terminé")
