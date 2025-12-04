# 🔧 CORRECTIONS BACKEND - ADAPTATION MYSQL

## ❌ Problèmes identifiés

### 1. SERVICE_CATALOGUE/controller.py

- ✅ **CORRIGÉ** : `nom_categorie` → `nom`
- ✅ **CORRIGÉ** : `prix_unitaire` → `prix`
- ✅ **CORRIGÉ** : `stock_actuel` → `stock`
- ✅ **CORRIGÉ** : `url_image` → `image_url`
- ✅ **CORRIGÉ** : Supprimé `description` et `unite`
- ⚠️ **ATTENTION** : Tables `detail_stock` et `favoris` n'existent PAS dans MySQL

### 2. SERVICE_COMMANDES/controller.py

- ❌ **À CORRIGER** : Utilise `panier` au lieu de `paniers` + `panier_items`
- ❌ **À CORRIGER** : Utilise `detail_panier` qui n'existe pas
- ❌ **À CORRIGER** : Structure complètement différente

### 3. SERVICE_CATALOGUE/app.py

- ✅ **CORRIGÉ** : Supprimé `initialiser_base()` (SQLite)

## 📊 Structure actuelle vs attendue

### Tables PANIER :

**Ancien SQLite** (ce que le controller utilise) :

```sql
CREATE TABLE panier (
    id_panier INTEGER PRIMARY KEY,
    id_utilisateur INTEGER,
    id_produit INTEGER,
    quantite INTEGER
);

CREATE TABLE detail_panier (
    id_detail_panier INTEGER PRIMARY KEY,
    id_panier INTEGER,
    id_produit INTEGER,
    quantite INTEGER,
    prix_unitaire DECIMAL,
    sous_total DECIMAL
);
```

**Nouveau MySQL** (ce qui existe vraiment) :

```sql
CREATE TABLE paniers (
    id_panier INT AUTO_INCREMENT PRIMARY KEY,
    id_client INT NOT NULL,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_client) REFERENCES clients(id_client)
);

CREATE TABLE panier_items (
    id_item INT AUTO_INCREMENT PRIMARY KEY,
    id_panier INT NOT NULL,
    id_produit INT NOT NULL,
    quantite INT NOT NULL DEFAULT 1,
    FOREIGN KEY (id_panier) REFERENCES paniers(id_panier),
    FOREIGN KEY (id_produit) REFERENCES produits(id_produit)
);
```

### Tables manquantes dans MySQL :

- ❌ `detail_stock` (gestion mouvements stock)
- ❌ `favoris` (favoris utilisateurs)

## 🎯 Solutions

### Option 1 : Ajouter les tables manquantes à MySQL ✅ RECOMMANDÉ

Ajouter au schéma `loya_design.sql` :

```sql
-- Table pour la gestion des stocks
CREATE TABLE detail_stock (
    id_mouvement INT AUTO_INCREMENT PRIMARY KEY,
    id_produit INT NOT NULL,
    type_mouvement ENUM('entree', 'sortie', 'correction', 'retour') NOT NULL,
    quantite INT NOT NULL,
    date_mouvement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    commentaire TEXT,
    id_admin INT,
    FOREIGN KEY (id_produit) REFERENCES produits(id_produit),
    FOREIGN KEY (id_admin) REFERENCES administrateurs(id_admin)
);

-- Table pour les favoris
CREATE TABLE favoris (
    id_favori INT AUTO_INCREMENT PRIMARY KEY,
    id_utilisateur INT NOT NULL,
    id_produit INT NOT NULL,
    date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_utilisateur) REFERENCES clients(id_client),
    FOREIGN KEY (id_produit) REFERENCES produits(id_produit),
    UNIQUE KEY unique_favori (id_utilisateur, id_produit)
);
```

### Option 2 : Adapter SERVICE_COMMANDES

**Réécrire les fonctions du controller pour utiliser** :

- `paniers` au lieu de `panier`
- `panier_items` au lieu de `detail_panier`
- `id_client` au lieu de `id_utilisateur`

## 📝 Actions requises

### Immédiat (pour que tout fonctionne) :

1. **Ajouter tables manquantes à MySQL**

   ```bash
   # Dans phpMyAdmin, exécuter les ALTER TABLE ci-dessus
   ```

2. **Corriger SERVICE_COMMANDES/controller.py**

   - Adapter structure panier
   - Renommer tables et colonnes

3. **Tester tous les services**
   - Exécuter les scripts de test
   - Vérifier les endpoints

### Optionnel (améliorations) :

1. Ajouter validation données
2. Ajouter gestion d'erreurs
3. Ajouter transactions
4. Ajouter logs

## 🚀 Prochaine étape

Choisir une approche :

- **A** : J'ajoute les tables manquantes au SQL et on continue
- **B** : On supprime les fonctionnalités favoris/stock du catalogue
- **C** : On refait le schéma MySQL complet pour correspondre exactement
