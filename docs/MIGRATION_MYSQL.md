# 🚀 MIGRATION VERS MYSQL - INSTRUCTIONS

## ✅ Ce qui a été fait

### 1. **Conversion complète vers MySQL**

Tous les services utilisent maintenant la base **loya_design** sur XAMPP :

- ✅ SERVICE_AUTHENTIFICATION (port 5001)
- ✅ SERVICE_CATALOGUE (port 5002)
- ✅ SERVICE_COMMANDES (port 5003)
- ✅ SERVICE_PAIEMENT (port 5005)

### 2. **Fichiers supprimés (SQLite)**

- ❌ Tous les fichiers `.db` (SQLite)
- ❌ Tous les `BD.py` (schémas SQLite)
- ❌ Tous les `test_insertions.py` (anciennes insertions SQLite)

### 3. **Nouveaux fichiers créés**

#### Base de données :

- `backend/micro_services/SERVICE_BD/loya_design.sql` - Schéma MySQL complet

#### Scripts utilitaires :

- `backend/inserer_donnees_test.py` - Insertion des données de test
- `backend/convertir_vers_mysql.py` - Script de conversion (déjà exécuté)

#### Fichiers de test par service :

- `SERVICE_AUTHENTIFICATION/test_service.py`
- `SERVICE_CATALOGUE/test_service.py`
- `SERVICE_COMMANDES/test_service.py`
- `SERVICE_PAIEMENT/test_service.py`

---

## 📋 PROCÉDURE DE DÉMARRAGE

### Étape 1 : Créer la base de données MySQL

1. **Ouvrir XAMPP** et démarrer **MySQL**
2. **Ouvrir phpMyAdmin** : http://localhost/phpmyadmin
3. **Exécuter le script SQL** :
   ```sql
   -- Copier tout le contenu de backend/micro_services/SERVICE_BD/loya_design.sql
   -- Le coller dans l'onglet SQL de phpMyAdmin
   -- Cliquer sur "Exécuter"
   ```

### Étape 2 : Insérer les données de test

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend
python inserer_donnees_test.py
```

**Résultat attendu :**

```
✅ 10 clients insérés
✅ 5 administrateurs insérés
✅ 5 conseillers insérés
✅ 6 catégories insérées
✅ 30 produits insérés
✅ 3 paniers créés
✅ 3 commandes insérées
✅ 3 paiements insérés
```

### Étape 3 : Démarrer les microservices

#### Terminal 1 - SERVICE_AUTHENTIFICATION (port 5001)

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_AUTHENTIFICATION
python app.py
```

#### Terminal 2 - SERVICE_CATALOGUE (port 5002)

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_CATALOGUE
python app.py
```

#### Terminal 3 - SERVICE_COMMANDES (port 5003)

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_COMMANDES
python app.py
```

#### Terminal 4 - SERVICE_PAIEMENT (port 5005)

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_PAIEMENT
python app.py
```

#### Terminal 5 - GATEWAY (port 9000)

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\GATEWAY
python app.py
```

### Étape 4 : Tester les services

#### Test AUTHENTIFICATION

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_AUTHENTIFICATION
python test_service.py
```

#### Test CATALOGUE

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_CATALOGUE
python test_service.py
```

#### Test COMMANDES

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_COMMANDES
python test_service.py
```

#### Test PAIEMENT

```powershell
cd C:\Users\Admin\Desktop\Noya_design\Projet_final\backend\micro_services\SERVICE_PAIEMENT
python test_service.py
```

---

## 🔑 IDENTIFIANTS DE TEST

### Clients

- **Email** : marie.tremblay@gmail.com
- **Mot de passe** : password123

### Administrateurs

- **Email** : luc.pelletier@loyaDesign.ca
- **Mot de passe** : admin123

### Conseillers

- **Email** : claire.dubois@loyaDesign.ca
- **Mot de passe** : conseiller123

---

## 📊 STRUCTURE DE LA BASE

```
loya_design (MySQL)
├── clients (10)
├── administrateurs (5)
├── conseillers (5)
├── categories (6)
├── produits (30)
├── paniers (3)
├── panier_items (5)
├── commandes (3)
├── commande_items (7)
└── paiements (3)
```

---

## ⚠️ NOTES IMPORTANTES

1. **XAMPP doit être démarré** avec MySQL avant de lancer les services
2. **Configuration MySQL par défaut** :

   - Host: localhost
   - User: root
   - Password: (vide)
   - Database: loya_design

3. **SERVICE_RDV** : Ce service n'a PAS été migré (autre base de données à venir)

4. **Mot de passe MySQL** : Si vous avez un mot de passe MySQL, modifiez-le dans :
   - `SERVICE_AUTHENTIFICATION/config.py`
   - `SERVICE_CATALOGUE/config.py`
   - `SERVICE_COMMANDES/config.py`
   - `SERVICE_PAIEMENT/config.py`

---

## 🛠️ DÉPENDANCES PYTHON

Si besoin, installer :

```powershell
pip install mysql-connector-python bcrypt flask fastapi uvicorn requests
```

---

## ✅ VALIDATION

Pour vérifier que tout fonctionne :

1. **Base de données créée** : Vérifier dans phpMyAdmin que `loya_design` existe
2. **Données insérées** : Vérifier qu'il y a 30 produits dans la table `produits`
3. **Services démarrés** :
   - http://127.0.0.1:5001 (Auth)
   - http://127.0.0.1:5002 (Catalogue)
   - http://127.0.0.1:5003 (Commandes)
   - http://127.0.0.1:5005 (Paiement)
   - http://127.0.0.1:9000 (Gateway)
4. **Tests passés** : Tous les fichiers `test_service.py` retournent ✅

---

## 🎯 PROCHAINES ÉTAPES

1. [ ] Créer la base MySQL pour SERVICE_RDV
2. [ ] Migrer SERVICE_RDV vers MySQL
3. [ ] Tester l'intégration complète avec le frontend
4. [ ] Tester le GATEWAY avec tous les services

---

**Date de migration** : 19 novembre 2025  
**Version** : MySQL 1.0
