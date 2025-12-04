# 📧 Guide d'envoi d'emails - SERVICE_PDF

## ✅ Ce qui a été fait

### 1. Installation de Flask-Mail

✅ Flask-Mail a été installé pour gérer l'envoi d'emails

### 2. Configuration Email (À COMPLÉTER PAR VOUS)

📝 **Fichier:** `config.py`

**Vous devez remplacer ces valeurs:**

```python
MAIL_USERNAME = 'votre-email@gmail.com'  # ← Votre email Gmail
MAIL_PASSWORD = 'xxxx xxxx xxxx xxxx'     # ← Mot de passe d'application Gmail
MAIL_DEFAULT_SENDER = 'votre-email@gmail.com'  # ← Même email
```

### 3. Fonction d'envoi créée

✅ `controller.py` → `envoyer_pdf_par_email()`

- Envoie le PDF au client
- Envoie le PDF au conseiller
- Messages personnalisés pour chacun

### 4. Route API créée

✅ `route.py` → `POST /pdf/envoyer/<id_document>`

- Accepte: email_client, email_conseiller, nom_client, nom_conseiller

### 5. Frontend mis à jour

✅ Service TypeScript créé: `pdfService.envoyerPDFParEmail()`

---

## 🔐 Configuration Gmail

### Étape 1: Activer la validation en 2 étapes

1. Allez sur: https://myaccount.google.com/security
2. Cliquez sur "Validation en 2 étapes"
3. Suivez les instructions pour l'activer

### Étape 2: Créer un mot de passe d'application

1. Retournez sur: https://myaccount.google.com/security
2. Cherchez "Mots de passe des applications"
3. Sélectionnez "Autre (nom personnalisé)"
4. Tapez: "Noya Design PDF Service"
5. Cliquez sur "Générer"
6. **COPIEZ le mot de passe** (format: `xxxx xxxx xxxx xxxx`)

### Étape 3: Modifier config.py

```python
# Dans backend/micro_services/SERVICE_PDF/config.py
MAIL_USERNAME = 'noya.design@gmail.com'  # Votre email
MAIL_PASSWORD = 'abcd efgh ijkl mnop'     # Le mot de passe généré
MAIL_DEFAULT_SENDER = 'noya.design@gmail.com'
```

---

## 🚀 Utilisation

### Option 1: Envoi manuel depuis le frontend

**Après génération du PDF:**

```typescript
import pdfService from "../services/pdfService";

// Générer le PDF
const response = await pdfService.genererPDF(
  idRdv,
  formulaire,
  clientInfo,
  rdvInfo
);

// Envoyer par email
await pdfService.envoyerPDFParEmail(
  response.id_document,
  "client@email.com",
  "conseiller@email.com",
  "Jean Dupont", // Nom du client (optionnel)
  "Marie Martin" // Nom du conseiller (optionnel)
);
```

### Option 2: Envoi automatique lors de la confirmation du RDV

**À implémenter dans SERVICE_RDV:**

Quand le conseiller confirme un rendez-vous, le système:

1. Met à jour le statut → 'confirme'
2. Vérifie s'il y a un PDF pour ce RDV
3. Envoie automatiquement le PDF par email

**Code à ajouter dans `SERVICE_RDV/controller.py`:**

```python
import requests

def confirmer_rendez_vous(self, id_rdv):
    """Confirme un rendez-vous et envoie le PDF par email"""
    try:
        conn = self.get_db_connection()
        cursor = conn.cursor(dictionary=True)

        # Récupérer les infos du RDV avec emails
        cursor.execute("""
            SELECT r.*,
                   c.email as email_client,
                   c.nom as nom_client,
                   c.prenom as prenom_client,
                   cons.email as email_conseiller,
                   cons.nom as nom_conseiller,
                   cons.prenom as prenom_conseiller
            FROM rendez_vous r
            JOIN clients c ON r.id_client = c.id_client
            JOIN conseillers cons ON r.id_conseiller = cons.id_conseiller
            WHERE r.id_rdv = %s
        """, (id_rdv,))
        rdv = cursor.fetchone()

        if not rdv:
            return {'erreur': 'Rendez-vous non trouvé'}, 404

        # Mettre à jour le statut
        cursor.execute("""
            UPDATE rendez_vous
            SET statut = 'confirme'
            WHERE id_rdv = %s
        """, (id_rdv,))
        conn.commit()
        cursor.close()
        conn.close()

        # Vérifier s'il y a un PDF pour ce RDV
        try:
            response = requests.get(f'http://127.0.0.1:5006/pdf/rdv/{id_rdv}')
            if response.status_code == 200:
                documents = response.json()
                if len(documents) > 0:
                    # Envoyer le dernier PDF généré
                    id_document = documents[0]['id_document']

                    nom_client = f"{rdv['prenom_client']} {rdv['nom_client']}"
                    nom_conseiller = f"{rdv['prenom_conseiller']} {rdv['nom_conseiller']}"

                    email_response = requests.post(
                        f'http://127.0.0.1:5006/pdf/envoyer/{id_document}',
                        json={
                            'email_client': rdv['email_client'],
                            'email_conseiller': rdv['email_conseiller'],
                            'nom_client': nom_client,
                            'nom_conseiller': nom_conseiller
                        }
                    )

                    if email_response.status_code == 200:
                        print(f"✅ Emails envoyés pour le RDV {id_rdv}")
                    else:
                        print(f"⚠️ Erreur envoi email: {email_response.text}")
        except Exception as e:
            print(f"⚠️ Erreur lors de l'envoi des emails: {str(e)}")
            # Ne pas faire échouer la confirmation si l'email échoue

        return {
            'success': True,
            'message': 'Rendez-vous confirmé'
        }, 200

    except Exception as e:
        return {'erreur': str(e)}, 500
```

---

## 📋 Contenu des emails

### Email envoyé au CLIENT:

```
Sujet: Votre formulaire de consultation - Noya Design

Bonjour [Nom du client],

Merci d'avoir rempli le formulaire de consultation pour votre projet d'aménagement.

Vous trouverez en pièce jointe le récapitulatif détaillé de vos préférences
et de votre vision.

Notre équipe reviendra vers vous prochainement pour discuter de votre projet
et vous proposer des solutions adaptées à vos besoins.

Cordialement,
L'équipe Noya Design

Pièce jointe: [PDF avec tous les détails du projet]
```

### Email envoyé au CONSEILLER:

```
Sujet: 📋 Nouveau formulaire de consultation client

Bonjour [Nom du conseiller],

Un client a rempli le formulaire de consultation pour son projet.

📧 Email du client : [email]
👤 Nom : [Nom complet]

Vous trouverez en pièce jointe tous les détails du projet :
• Styles préférés
• Couleurs souhaitées
• Budget
• Pièces concernées
• Description détaillée du projet

Merci de prendre contact avec le client pour planifier la suite.

Cordialement,
Système Noya Design

Pièce jointe: [PDF avec tous les détails du projet]
```

---

## 🧪 Test de l'envoi d'email

### 1. Démarrer SERVICE_PDF

```bash
cd backend\micro_services\SERVICE_PDF
python app.py
```

### 2. Tester avec curl (ou Postman)

```bash
curl -X POST http://127.0.0.1:5006/pdf/envoyer/1 \
  -H "Content-Type: application/json" \
  -d '{
    "email_client": "client@test.com",
    "email_conseiller": "conseiller@test.com",
    "nom_client": "Jean Dupont",
    "nom_conseiller": "Marie Martin"
  }'
```

### 3. Vérifier les logs

Vous devriez voir dans le terminal:

```
✅ Email envoyé au client : client@test.com
✅ Email envoyé au conseiller : conseiller@test.com
```

---

## ⚠️ Problèmes courants

### Erreur: "Authentication failed"

- Vérifiez que vous avez activé la validation en 2 étapes
- Vérifiez que vous utilisez un mot de passe d'application (pas votre mot de passe Gmail normal)

### Erreur: "Connection refused"

- Vérifiez que le port SMTP est 587 (pas 465)
- Vérifiez que MAIL_USE_TLS est True

### Email non reçu

- Vérifiez les spams
- Vérifiez que les adresses email sont valides
- Regardez les logs dans le terminal du SERVICE_PDF

---

## 📦 Résumé des fichiers modifiés

✅ `config.py` - Configuration email ajoutée
✅ `requirements.txt` - Flask-Mail ajouté
✅ `app.py` - Flask-Mail initialisé
✅ `controller.py` - Fonction envoyer_pdf_par_email() ajoutée
✅ `route.py` - Route POST /pdf/envoyer/<id> ajoutée
✅ `frontend3/src/config/endpoints.ts` - Endpoint ajouté
✅ `frontend3/src/services/pdfService.ts` - Méthode envoyerPDFParEmail() ajoutée

---

## 🎯 Prochaines étapes

1. **CONFIGURER** votre email dans `config.py`
2. **REDÉMARRER** SERVICE_PDF
3. **TESTER** l'envoi d'un email
4. **IMPLÉMENTER** l'envoi automatique lors de la confirmation (optionnel)

Bonne chance ! 🚀
