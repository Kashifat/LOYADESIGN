# LOYADESIGN

Plateforme de design intérieur et extérieur avec architecture microservices.

## 🏗️ Architecture

### Backend (Microservices)
- **GATEWAY** - Point d'entrée API
- **SERVICE_AUTHENTIFICATION** - Gestion utilisateurs et JWT
- **SERVICE_CATALOGUE** - Produits et catégories
- **SERVICE_COMMANDES** - Gestion des commandes
- **SERVICE_PAIEMENT** - Intégration paiements
- **SERVICE_RDV** - Gestion rendez-vous
- **SERVICE_MESSAGERIE** - Chat et notifications
- **SERVICE_IA** - Assistant virtuel LOYA (RAG + recherche produits)
- **SERVICE_ZOOM** - Intégration visioconférences
- **SERVICE_PDF** - Génération documents

### Frontend
- React + TypeScript
- Interface moderne et responsive
- Chatbot intelligent intégré

### RAG Code
- Backend RAG pour l'assistant LOYA
- Analyse de documents et recherche sémantique

## 🚀 Technologies

- **Backend**: Python, FastAPI, Flask
- **Frontend**: React, TypeScript
- **IA**: LlamaIndex, OpenAI API
- **Base de données**: MySQL
- **Authentification**: JWT

## 📦 Installation

### Prérequis
- Python 3.8+
- Node.js 16+
- MySQL

### Backend
```bash
cd backend/micro_services
pip install -r ../../requirements.txt
```

### Frontend
```bash
cd frontend3
npm install
```

## 🔧 Configuration

Créer un fichier `.env` dans chaque microservice avec les variables nécessaires :
- `OPENAI_API_KEY`
- `DATABASE_URL`
- `JWT_SECRET`

## 📄 Documentation

Consultez le dossier `docs/` pour plus d'informations :
- Guide d'implémentation
- Configuration email et Zoom
- Tests et déploiement

## 👥 Contribution

Projet développé pour LOYADESIGN.

## 📝 Licence

Tous droits réservés © 2025 LOYADESIGN
