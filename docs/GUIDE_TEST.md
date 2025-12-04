# Guide de Test - SERVICE_IA & Frontend Integration

## ✅ Statut de l'Intégration

### Backend

- [x] SERVICE_IA avec FastAPI sur port 5010
- [x] Endpoints: `/ia/chat`, `/ia/suggestions`, `/ia/health`
- [x] Détection d'intention (réservation RDV, consultation produits, etc.)
- [x] Actions backend (appels API vers RDV, CATALOGUE, COMMANDES)
- [x] Index RAG avec documents métier (5 fichiers txt)
- [x] Gateway route `/api/ia` configurée

### Frontend

- [x] `iaService.ts` connecté aux vrais endpoints
- [x] Types TypeScript alignés avec backend
- [x] ChatbotWidget mis à jour pour appels réels
- [x] Gestion user_id depuis AuthContext
- [x] Affichage sources RAG
- [x] Suggestions contextuelles dynamiques
- [x] Gestion erreurs (503, 400, requires_auth)

---

## 🚀 Démarrage Complet

### 1. Prérequis

```powershell
# Installer Ollama (si pas déjà fait)
# Télécharger depuis https://ollama.com/download

# Pull du modèle
ollama pull llama3.2

# Vérifier qu'Ollama tourne
ollama list
```

### 2. Installer les Dépendances SERVICE_IA

```powershell
cd backend/micro_services/SERVICE_IA
pip install -r requirements.txt
```

### 3. Démarrer les Services Backend (dans des terminaux séparés)

**Terminal 1 - SERVICE_AUTHENTIFICATION** (port 5001)

```powershell
cd backend/micro_services/SERVICE_AUTHENTIFICATION
python app.py
```

**Terminal 2 - SERVICE_CATALOGUE** (port 5002)

```powershell
cd backend/micro_services/SERVICE_CATALOGUE
python app.py
```

**Terminal 3 - SERVICE_RDV** (port 5004)

```powershell
cd backend/micro_services/SERVICE_RDV
python app.py
```

**Terminal 4 - SERVICE_IA** (port 5010)

```powershell
cd backend/micro_services/SERVICE_IA
python -m uvicorn app:app --host 127.0.0.1 --port 5010 --reload
```

**Terminal 5 - GATEWAY** (port 9000)

```powershell
cd backend/micro_services/GATEWAY
python app.py
```

### 4. Démarrer le Frontend

```powershell
cd frontend3
npm start
```

---

## 🧪 Tests à Effectuer

### Test 1 : Vérifier Service IA Standalone

```powershell
# Health check
Invoke-WebRequest -Uri "http://127.0.0.1:5010/health" -Method GET

# Test chat direct
$body = @{
    message = "Quels services proposez-vous ?"
    model_name = "llama3.2"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://127.0.0.1:5010/ia/chat" -Method POST -Body $body -ContentType "application/json"
```

**Résultat attendu :**

- Status 200
- Réponse JSON avec `answer`, `sources`, `intent`

### Test 2 : Vérifier Gateway

```powershell
# Via Gateway
$body = @{
    message = "Comment prendre rendez-vous ?"
    model_name = "llama3.2"
} | ConvertTo-Json

Invoke-WebRequest -Uri "http://127.0.0.1:9000/api/ia/chat" -Method POST -Body $body -ContentType "application/json"
```

**Résultat attendu :**

- Status 200
- Réponse complète avec informations sur les consultations

### Test 3 : Chatbot Frontend (Non Connecté)

1. Ouvrir `http://localhost:3000`
2. Cliquer sur l'icône du chatbot 💬
3. Taper : **"Quels sont vos styles de design ?"**

**Résultat attendu :**

- Réponse de Loya avec infos sur les collections (Scandinave, Industrielle, etc.)
- Sources affichées en bas du message
- Pas d'erreur 503

### Test 4 : Suggestions Contextuelles

1. Aller sur la page Catalogue
2. Ouvrir le chatbot
3. Observer les suggestions

**Résultat attendu :**

- Suggestions adaptées : "Montrez-moi les nouveautés", "Quels meubles pour un salon moderne ?", etc.

### Test 5 : Action RDV (Non Connecté)

Taper : **"Je veux prendre rendez-vous"**

**Résultat attendu :**

- Loya détecte l'intention `book_rdv`
- Message : "Vous devez être connecté pour réserver un rendez-vous"
- Second message automatique : "🔐 Pour cette action, veuillez vous connecter"
- `requires_auth=true` dans la réponse

### Test 6 : Action RDV (Connecté Client)

1. Se connecter comme client
2. Ouvrir chatbot
3. Taper : **"Voir mes rendez-vous"**

**Résultat attendu :**

- Liste des RDV du client avec dates et conseillers
- Ou message si aucun RDV

### Test 7 : Recherche Produits

Taper : **"Chercher des canapés modernes"**

**Résultat attendu :**

- Loya détecte `search_products`
- Appel au SERVICE_CATALOGUE avec query="canapés modernes"
- Liste des produits trouvés avec prix
- Si aucun produit, message approprié

### Test 8 : Question Générale (RAG)

Taper : **"Quels sont vos délais de livraison ?"**

**Résultat attendu :**

- Loya répond avec infos depuis `faq_clients.txt`
- Mention des délais (5-10 jours, 2-3 semaines, 4-6 semaines)
- Sources affichées (faq_clients.txt)

### Test 9 : Question Hors Sujet

Taper : **"Qui a gagné la coupe du monde 2022 ?"**

**Résultat attendu :**

- Loya indique qu'elle ne trouve pas l'info dans les documents
- Propose de contacter un conseiller ou de poser une autre question

### Test 10 : Gestion d'Erreur (Service Down)

1. Arrêter SERVICE_IA (Ctrl+C dans terminal)
2. Taper un message dans le chatbot

**Résultat attendu :**

- Message d'erreur : "Le service IA n'est pas disponible..."
- Pas de crash frontend

---

## 🐛 Debugging

### Le chatbot ne répond pas

**Vérifier :**

```powershell
# 1. SERVICE_IA tourne ?
Invoke-WebRequest -Uri "http://127.0.0.1:5010/health"

# 2. Gateway tourne et route vers IA ?
Invoke-WebRequest -Uri "http://127.0.0.1:9000/api/ia/health"

# 3. Index chargé ?
# Réponse doit contenir "index_loaded": true
```

### Réponses génériques / pas d'actions

**Vérifier :**

- Les services backend (RDV, CATALOGUE) sont démarrés
- Les URLs dans `controler.py` sont correctes (127.0.0.1:5004, 5002, etc.)
- Le user_id est bien transmis depuis le frontend

### Erreur "Module not found: llama_index"

```powershell
pip install llama-index llama-index-llms-ollama llama-index-embeddings-huggingface
```

### Ollama timeout ou erreur connexion

```powershell
# Vérifier qu'Ollama tourne
ollama list

# Relancer Ollama si nécessaire
ollama serve
```

### Index non créé / Pas de sources

```powershell
# Vérifier que le dossier data contient les fichiers
ls backend/micro_services/SERVICE_IA/data

# Forcer la réindexation
$body = "{}" | ConvertTo-Json
Invoke-WebRequest -Uri "http://127.0.0.1:5010/ia/reindex" -Method POST -Body $body -ContentType "application/json"
```

---

## 📊 Logs Utiles

### Backend SERVICE_IA

```
INFO:     Started server process [PID]
INFO:     Waiting for application startup.
Chargement de l'index depuis le stockage persistant...
Index chargé avec succes
INFO:     Application startup complete.
```

### Console Frontend (DevTools)

```javascript
// Appel réussi
POST http://127.0.0.1:9000/api/ia/chat 200 OK

// Erreur
Error: Le service IA n'est pas disponible...
```

---

## ✨ Fonctionnalités Avancées (À Implémenter)

1. **Extraction de date/heure naturelle** : "demain à 14h" → parsing automatique
2. **Confirmation multi-étapes** : Workflow guidé pour réservation RDV
3. **Historique conversation** : Contexte persistant ("le rendez-vous dont je parlais")
4. **Upload fichiers backend** : Traiter images/PDF envoyés par l'utilisateur
5. **Streaming** : Réponse progressive (comme ChatGPT)
6. **Notifications** : Alertes temps réel sur actions réussies

---

## 📝 Checklist Finale

- [ ] Ollama installé et modèle `llama3.2` téléchargé
- [ ] SERVICE_IA démarre sans erreur
- [ ] Index RAG créé (5 documents chargés)
- [ ] Gateway route `/api/ia` OK
- [ ] Frontend chatbot appelle vrais endpoints
- [ ] Test "Quels services ?" → Réponse complète
- [ ] Test "Prendre RDV" (non connecté) → requires_auth
- [ ] Test "Mes RDV" (connecté) → Liste des RDV
- [ ] Test "Chercher canapés" → Produits affichés
- [ ] Suggestions contextuelles chargées

**Si tous les tests passent : 🎉 INTÉGRATION RÉUSSIE !**
