# 🎥 Configuration du Service Zoom

## 📋 Étapes de configuration

### 1. Créer un compte Zoom (si ce n'est pas déjà fait)

- Aller sur https://zoom.us/signup
- Créer un compte gratuit

### 2. Créer une application Server-to-Server OAuth

1. Aller sur https://marketplace.zoom.us/develop/create
2. Cliquer sur **"Build App"**
3. Choisir **"Server-to-Server OAuth"**
4. Remplir les informations:
   - **App Name**: `Noya Design Meetings`
   - **Company Name**: `Noya Design`
   - **Developer Contact**: Votre email
5. Cliquer sur **"Create"**

### 3. Récupérer les credentials

Dans la page de l'application, onglet **"App Credentials"**:

- Copier **Account ID**
- Copier **Client ID**
- Copier **Client Secret**

### 4. Configurer les scopes (permissions)

Dans l'onglet **"Scopes"**:

- Ajouter: `meeting:write:admin`
- Ajouter: `meeting:read:admin`
- Ajouter: `user:read:admin`

### 5. Activer l'application

Dans l'onglet **"Activation"**:

- Cliquer sur **"Activate your app"**

### 6. Mettre à jour config.py

Ouvrir `config.py` et remplacer:

```python
ZOOM_ACCOUNT_ID = 'VOTRE_ACCOUNT_ID'
ZOOM_CLIENT_ID = 'VOTRE_CLIENT_ID'
ZOOM_CLIENT_SECRET = 'VOTRE_CLIENT_SECRET'
```

## 🧪 Tester le service

### Démarrer le service:

```bash
cd backend/micro_services/SERVICE_ZOOM
python app.py
```

### Vérifier le health check:

```bash
curl http://127.0.0.1:5007/zoom/health
```

### Créer une réunion test:

```bash
curl -X POST http://127.0.0.1:5007/zoom/creer-reunion \
  -H "Content-Type: application/json" \
  -d '{
    "id_rdv": 1,
    "date_rdv": "2025-11-25T14:00:00",
    "duree": 60,
    "nom_client": "Jean Dupont",
    "email_client": "jean@example.com",
    "nom_conseiller": "Marie Martin"
  }'
```

## ✅ Vérification

Si tout fonctionne, vous devriez voir:

- ✅ Token généré avec succès
- ✅ Réunion créée sur Zoom
- ✅ Réunion sauvegardée en BD
- ✅ Lien de réunion retourné

## 🐛 Problèmes courants

### Erreur: "Username and Password not accepted"

- Vérifier que les credentials sont corrects
- Vérifier que l'app est activée

### Erreur: "Invalid access token"

- Vérifier les scopes (permissions)
- Re-générer le Client Secret

### Erreur: "User does not exist"

- Vérifier que votre compte Zoom est actif
- Se connecter au moins une fois sur zoom.us

## 📚 Documentation

- API Zoom: https://developers.zoom.us/docs/api/
- Server-to-Server OAuth: https://developers.zoom.us/docs/internal-apps/s2s-oauth/
