# Guide du Nouveau Flux Conversationnel RDV avec UI

## 🎯 Vue d'ensemble

Le nouveau système de prise de rendez-vous utilise une approche conversationnelle avec des boutons interactifs dans le chat, offrant une expérience utilisateur fluide et guidée.

## 🏗️ Architecture

### Backend (SERVICE_IA)

**Intent**: `PRENDRE_RDV`

- Détecté par les mots-clés: "je veux prendre", "j'aimerais prendre", "aide moi à prendre", "peux-tu m'aider à prendre"
- Déclenche le flux conversationnel avec UI

**Fonction principale**: `action_prendre_rdv_ui(user_id, message, meta)`

**5 étapes du flux**:

1. **Choisir conseiller** → `ui.type = "choose_conseiller"`
2. **Choisir créneau** → `ui.type = "choose_creneau"`
3. **Choisir mode** → `ui.type = "choose_mode"`
4. **Créer RDV** → Appelle `POST /rdv/rendez_vous/ajouter`
5. **Proposer formulaire** → `ui.type = "ask_form"` puis `ui.type = "redirect_form"`

### Frontend (ChatbotWidget)

**État conversationnel**: `conversationMeta`

- Stocke `conseiller_id`, `creneau_id`, `mode`, `form_response`
- Transmis via `meta` dans chaque appel

**Composants UI dynamiques**:

- `ConseillerButtons` : Boutons pour choisir un conseiller
- `CreneauButtons` : Boutons pour choisir un créneau
- `ModeButtons` : Boutons "En ligne" / "En magasin"
- `FormQuestion` : Boutons "Oui" / "Non" pour le formulaire

## 📋 Flux complet

```
1️⃣ User: "Je veux prendre un rendez-vous"
   Backend détecte Intent.PRENDRE_RDV
   Backend appelle GET /rdv/conseillers/rdv/all
   Backend renvoie:
   {
     answer: "🎯 Avec plaisir ! Voici nos 3 conseillers experts...",
     ui: {
       type: "choose_conseiller",
       conseillers: [
         {id_conseiller: 1, nom: "Dupont", prenom: "Marie", specialite: "Design moderne"},
         ...
       ]
     }
   }
   Frontend affiche des boutons conseillers

2️⃣ User clique sur "Marie Dupont"
   Frontend envoie:
   {
     message: "Je choisis Marie Dupont",
     meta: {conseiller_id: 1, conseiller_nom: "Marie Dupont"}
   }
   Backend appelle GET /rdv/disponibilites/all?id_conseiller=1
   Backend renvoie:
   {
     answer: "📅 Parfait ! Voici les créneaux disponibles pour Marie...",
     ui: {
       type: "choose_creneau",
       creneaux: [{id_disponibilite: 15, date_jour: "2025-11-27", heure_debut: "14:00:00", ...}],
       conseiller: {id: 1, nom: "Marie Dupont"}
     }
   }
   Frontend affiche des boutons créneaux

3️⃣ User clique sur "27/11/2025 14h"
   Frontend envoie:
   {
     message: "Je choisis le 2025-11-27 à 14:00:00",
     meta: {
       conseiller_id: 1,
       conseiller_nom: "Marie Dupont",
       creneau_id: 15,
       creneau_info: {date: "2025-11-27", heure: "14:00:00"}
     }
   }
   Backend renvoie:
   {
     answer: "🎨 Excellent choix ! Rendez-vous le 27/11 à 14h. En ligne ou en magasin ?",
     ui: {
       type: "choose_mode",
       modes: [
         {value: "en_ligne", label: "💻 En ligne (visioconférence)"},
         {value: "en_magasin", label: "🏪 En magasin"}
       ]
     }
   }

4️⃣ User clique sur "En ligne"
   Frontend envoie:
   {
     message: "Je préfère en ligne",
     meta: {..., mode: "en_ligne"}
   }
   Backend appelle POST /rdv/rendez_vous/ajouter
   Backend renvoie:
   {
     answer: "✅ Parfait ! Votre RDV avec Marie le 27/11 à 14h (en ligne) est confirmé!\n\n📋 Référence: #42\n\n💡 Souhaitez-vous remplir un formulaire...",
     ui: {
       type: "ask_form",
       rdv_id: 42
     }
   }
   Frontend affiche boutons "Oui" / "Non"

5️⃣ User clique sur "Oui"
   Frontend envoie:
   {
     message: "Oui, je veux remplir le formulaire",
     meta: {..., form_response: "oui"}
   }
   Backend renvoie:
   {
     answer: "🎉 Excellente idée ! Je vais vous rediriger...",
     ui: {
       type: "redirect_form",
       url: "/client/formulaire-consultation",
       rdv_id: 42
     }
   }
   Frontend redirige vers le formulaire après 2 secondes
```

## 🔧 Endpoints SERVICE_RDV utilisés

| Endpoint                                  | Méthode | Description                    |
| ----------------------------------------- | ------- | ------------------------------ |
| `/rdv/conseillers/rdv/all`                | GET     | Liste tous les conseillers     |
| `/rdv/disponibilites/all?id_conseiller=X` | GET     | Disponibilités d'un conseiller |
| `/rdv/rendez_vous/ajouter`                | POST    | Créer un rendez-vous           |

**Payload création RDV**:

```json
{
  "id_client": 123,
  "id_disponibilite": 15,
  "canal": "en_ligne",
  "commentaire_client": "Rendez-vous pris via l'assistant IA Loya"
}
```

## 🎨 Avantages du nouveau système

### UX améliorée

- ✅ Pas de saisie manuelle → clics sur boutons
- ✅ Pas d'erreurs de parsing (dates, noms)
- ✅ Guidage visuel étape par étape
- ✅ Feedback immédiat

### Architecture propre

- ✅ Séparation claire: SERVICE_IA (orchestration) / SERVICE_RDV (métier)
- ✅ État conversationnel explicite via `meta`
- ✅ UI déclarative avec `ui.type`
- ✅ Réutilisation du formulaire existant

### Scalabilité

- ✅ Facile d'ajouter de nouvelles étapes
- ✅ Personnalisation par conseiller (horaires, modes)
- ✅ Support de plusieurs parcours conversationnels

## 🧪 Tests recommandés

### Test manuel

```powershell
# 1. Message initial
$body = @{
    message = "Je veux prendre un rendez-vous"
    user_id = 1
} | ConvertTo-Json

Invoke-RestMethod -Method POST -Uri http://127.0.0.1:9000/api/ia/chat -Body $body -ContentType 'application/json'

# 2. Réponse attendue: ui.type = "choose_conseiller" avec liste conseillers
# Frontend affiche boutons

# 3. Clic sur conseiller (simulé)
$body = @{
    message = "Je choisis Marie Dupont"
    user_id = 1
    meta = @{
        conseiller_id = 1
        conseiller_nom = "Marie Dupont"
    }
} | ConvertTo-Json -Depth 3

Invoke-RestMethod -Method POST -Uri http://127.0.0.1:9000/api/ia/chat -Body $body -ContentType 'application/json'

# 4. Réponse attendue: ui.type = "choose_creneau" avec créneaux disponibles
# Continuer le flux avec creneau_id, mode, form_response
```

### Test frontend

1. Ouvrir `http://localhost:3000`
2. Se connecter en tant que client
3. Ouvrir le chatbot
4. Taper "Je veux prendre un rendez-vous"
5. Vérifier l'affichage des boutons à chaque étape
6. Cliquer sur les boutons et vérifier la progression
7. Vérifier la redirection vers le formulaire

## 🚀 Extensions futures

### Étape supplémentaire: choix de la durée

```python
if meta.get("conseiller_id") and not meta.get("duree"):
    return {
        "success": True,
        "message": "⏱️ Quelle durée souhaitez-vous pour votre consultation ?",
        "ui": {
            "type": "choose_duree",
            "durees": [
                {"value": 30, "label": "30 min - Découverte gratuite"},
                {"value": 60, "label": "1h - Consultation standard"},
                {"value": 120, "label": "2h - Consultation premium"}
            ]
        }
    }
```

### Étape supplémentaire: choix du type de projet

```python
if meta.get("conseiller_id") and not meta.get("type_projet"):
    return {
        "success": True,
        "message": "🏠 Quel type de projet souhaitez-vous réaliser ?",
        "ui": {
            "type": "choose_projet",
            "projets": [
                {"value": "salon", "label": "🛋️ Salon"},
                {"value": "cuisine", "label": "🍽️ Cuisine"},
                {"value": "chambre", "label": "🛏️ Chambre"},
                {"value": "bureau", "label": "💼 Bureau"},
                {"value": "complet", "label": "🏡 Maison complète"}
            ]
        }
    }
```

### Support multi-langues

```python
def get_message(key: str, lang: str = "fr") -> str:
    messages = {
        "fr": {
            "choose_conseiller": "🎯 Avec plaisir ! Voici nos conseillers experts...",
            "choose_creneau": "📅 Parfait ! Voici les créneaux disponibles...",
            ...
        },
        "en": {
            "choose_conseiller": "🎯 With pleasure! Here are our expert advisors...",
            "choose_creneau": "📅 Perfect! Here are the available slots...",
            ...
        }
    }
    return messages.get(lang, {}).get(key, "")
```

## 📝 Notes de migration

### Ancien système (BOOK_RDV)

- Basé sur parsing de texte ("Marie", "demain à 14h")
- Utilise `action_data` pour retour structuré
- Détection automatique conseiller/date dans le message

### Nouveau système (PRENDRE_RDV)

- Basé sur UI interactive avec boutons
- Utilise `ui` pour retour structuré + `meta` pour état
- Pas de parsing nécessaire (données transmises directement)

**Les deux systèmes coexistent** pour assurer la compatibilité. Le nouveau système est recommandé pour tous les nouveaux flux conversationnels.

## ✅ Checklist d'implémentation complète

- [x] Backend: ChatRequest.meta ajouté
- [x] Backend: ChatResponse.ui ajouté (remplace action_data)
- [x] Backend: Intent.PRENDRE_RDV ajouté
- [x] Backend: action_prendre_rdv_ui() créé avec 5 étapes
- [x] Backend: execute_action() modifié pour gérer PRENDRE_RDV
- [x] Backend: Proposition formulaire après confirmation RDV
- [x] Frontend: iaService.sendMessage() modifié pour envoyer meta
- [x] Frontend: ChatResponse.ui interface ajoutée
- [x] Frontend: conversationMeta state ajouté
- [x] Frontend: ConseillerButtons composant créé
- [x] Frontend: CreneauButtons composant créé
- [x] Frontend: ModeButtons composant créé
- [x] Frontend: FormQuestion composant créé
- [x] Frontend: Redirection automatique vers formulaire

**Statut**: ✅ Implémentation complète et fonctionnelle
