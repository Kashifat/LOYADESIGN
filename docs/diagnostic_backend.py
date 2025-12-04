"""
Script de diagnostic complet du backend MySQL
Vérifie la cohérence entre les controllers et la base de données
"""

import re
from pathlib import Path

# Mapping des différences entre l'ancien SQLite et le nouveau MySQL
MAPPINGS = {
    "categories": {
        "nom_categorie": "nom",  # La table categories a une colonne 'nom' pas 'nom_categorie'
        "description": None  # La table n'a pas de colonne description
    },
    "produits": {
        "prix_unitaire": "prix",  # Colonne 'prix' dans MySQL
        "stock_actuel": "stock",  # Colonne 'stock' dans MySQL
        "unite": None,  # Pas de colonne 'unite' dans MySQL
        "url_image": "image_url"  # Colonne 'image_url' dans MySQL
    },
    "panier": {
        # Ancien: table panier (id_panier, id_utilisateur, id_produit, quantite)
        # Nouveau: tables paniers + panier_items
        "OLD_STRUCTURE": "single_table",
        "NEW_STRUCTURE": "two_tables"
    }
}

def analyser_controller(filepath):
    """Analyse un fichier controller pour trouver les colonnes utilisées"""
    with open(filepath, 'r', encoding='utf-8') as f:
        contenu = f.read()
    
    problemes = []
    
    # Rechercher les INSERT INTO
    inserts = re.findall(r'INSERT INTO (\w+)\s*\((.*?)\)', contenu, re.DOTALL)
    for table, colonnes in inserts:
        cols = [c.strip() for c in colonnes.split(',')]
        for col in cols:
            if table == "categories" and col == "nom_categorie":
                problemes.append(f"❌ INSERT INTO categories utilise 'nom_categorie' au lieu de 'nom'")
            if table == "categories" and col == "description":
                problemes.append(f"⚠️  INSERT INTO categories utilise 'description' qui n'existe pas dans MySQL")
            if table == "produits" and col == "prix_unitaire":
                problemes.append(f"❌ INSERT INTO produits utilise 'prix_unitaire' au lieu de 'prix'")
            if table == "produits" and col == "stock_actuel":
                problemes.append(f"❌ INSERT INTO produits utilise 'stock_actuel' au lieu de 'stock'")
            if table == "produits" and col == "url_image":
                problemes.append(f"❌ INSERT INTO produits utilise 'url_image' au lieu de 'image_url'")
            if table == "produits" and col == "unite":
                problemes.append(f"⚠️  INSERT INTO produits utilise 'unite' qui n'existe pas dans MySQL")
    
    # Rechercher les SELECT
    selects = re.findall(r'SELECT.*?FROM (\w+)', contenu, re.DOTALL)
    
    # Rechercher WHERE avec colonnes
    wheres = re.findall(r'WHERE\s+(\w+)\s*=', contenu)
    for col in wheres:
        if col == "nom_categorie":
            problemes.append(f"❌ WHERE utilise 'nom_categorie' au lieu de 'nom'")
        if col == "prix_unitaire":
            problemes.append(f"❌ WHERE utilise 'prix_unitaire' au lieu de 'prix'")
        if col == "stock_actuel":
            problemes.append(f"❌ WHERE utilise 'stock_actuel' au lieu de 'stock'")
    
    return problemes

def main():
    print("=" * 80)
    print("🔍 DIAGNOSTIC DU BACKEND - COHÉRENCE MYSQL")
    print("=" * 80)
    
    base_dir = Path(__file__).resolve().parent
    services = ["SERVICE_AUTHENTIFICATION", "SERVICE_CATALOGUE", "SERVICE_COMMANDES", "SERVICE_PAIEMENT"]
    
    tous_problemes = {}
    
    for service in services:
        controller_path = base_dir / "micro_services" / service / "controller.py"
        if controller_path.exists():
            print(f"\n📁 {service}/controller.py")
            problemes = analyser_controller(controller_path)
            if problemes:
                tous_problemes[service] = problemes
                for p in set(problemes):  # set() pour éviter les doublons
                    print(f"   {p}")
            else:
                print(f"   ✅ Aucun problème détecté")
        else:
            print(f"\n⚠️  {service}/controller.py non trouvé")
    
    print("\n" + "=" * 80)
    print("📊 RÉSUMÉ")
    print("=" * 80)
    
    if tous_problemes:
        print(f"\n⚠️  {len(tous_problemes)} service(s) avec des problèmes détectés\n")
        for service, problemes in tous_problemes.items():
            print(f"❌ {service}: {len(set(problemes))} problème(s)")
        
        print("\n" + "=" * 80)
        print("🔧 CORRECTIONS NÉCESSAIRES")
        print("=" * 80)
        print("""
Les controllers utilisent encore les anciennes colonnes SQLite.
Il faut soit :

Option 1 : Modifier la base MySQL pour correspondre aux controllers
   - Renommer 'nom' en 'nom_categorie' dans categories
   - Renommer 'prix' en 'prix_unitaire' dans produits
   - Renommer 'stock' en 'stock_actuel' dans produits
   - Renommer 'image_url' en 'url_image' dans produits
   - Ajouter colonnes 'description' (categories), 'unite' (produits)

Option 2 : Modifier les controllers pour correspondre à la base MySQL ✅ RECOMMANDÉ
   - Remplacer 'nom_categorie' par 'nom' dans SERVICE_CATALOGUE
   - Remplacer 'prix_unitaire' par 'prix' dans SERVICE_CATALOGUE
   - Remplacer 'stock_actuel' par 'stock' dans SERVICE_CATALOGUE
   - Remplacer 'url_image' par 'image_url' dans SERVICE_CATALOGUE
   - Supprimer références à 'unite' et 'description'
        """)
    else:
        print("\n✅ Aucun problème détecté ! Le backend est cohérent avec la base MySQL.")
    
    print("\n" + "=" * 80)

if __name__ == "__main__":
    main()
