# 📧 Configuration de l'envoi d'emails automatique

## ⚠️ Problème actuel

Le mot de passe d'application Gmail actuel (`jqco xdof qlxc vfcr`) est **invalide ou révoqué**.

Erreur Gmail : `535 - Username and Password not accepted`

---

## ✅ Solution : Générer un nouveau mot de passe d'application

### Étape 1 : Activer la validation en deux étapes

1. Allez sur : https://myaccount.google.com/signinoptions/two-step-verification
2. Connectez-vous avec **loyadesign@gmail.com**
3. Cliquez sur **"Activer"**
4. Suivez les instructions (SMS ou application Authenticator)

### Étape 2 : Générer un mot de passe d'application

1. Allez sur : https://myaccount.google.com/apppasswords
2. Connectez-vous si nécessaire
3. Dans **"Sélectionner l'application"**, choisissez **"Autre (nom personnalisé)"**
4. Tapez : **"Noya Design Service PDF"**
5. Cliquez sur **"Générer"**
6. **Copiez le mot de passe à 16 caractères** (format: `xxxx xxxx xxxx xxxx`)

### Étape 3 : Mettre à jour la configuration

1. Ouvrez : `backend/micro_services/SERVICE_PDF/config.py`
2. Remplacez la ligne :
   ```python
   MAIL_PASSWORD = 'jqco xdof qlxc vfcr'
   ```
   Par :
   ```python
   MAIL_PASSWORD = 'VOTRE_NOUVEAU_MOT_DE_PASSE'  # 16 caractères sans espaces
   ```
3. **Sauvegardez le fichier**

### Étape 4 : Redémarrer le service

```powershell
cd backend\micro_services\SERVICE_PDF
python app.py
```

---

## 🔄 Logique d'envoi automatique (MAINTENANT ACTIVÉE)

### Quand les emails sont-ils envoyés ?

**Automatiquement** lorsqu'un conseiller confirme un rendez-vous :

1. **Conseiller** se connecte à son dashboard
2. Va dans **"Mes rendez-vous"**
3. Clique sur **"Confirmer"** pour un rendez-vous
4. Le SERVICE_RDV change le statut à **"confirme"**
5. **🎯 SERVICE_RDV appelle automatiquement SERVICE_PDF**
6. Vérifie si un PDF existe pour ce rendez-vous
7. Si OUI → Envoie les emails au client ET au conseiller
8. Si NON → Affiche un avertissement dans les logs

### Flux technique

```
CONSEILLER confirme RDV
      ↓
SERVICE_RDV : PATCH /rendez_vous/update/{id}/statut
      ↓
controller.changer_statut_rendez_vous(id_rdv, "confirme")
      ↓
1. Met à jour le statut en base de données
2. Récupère les infos du client (email, nom)
3. Récupère les infos du conseiller (email, nom)
4. Vérifie si un PDF existe : GET /pdf/rdv/{id_rdv}
5. Si PDF trouvé → POST /pdf/envoyer/{id_document}
      ↓
SERVICE_PDF : envoyer_pdf_par_email()
      ↓
1. Récupère le PDF depuis pdfs_generes/
2. Crée 2 emails (client + conseiller)
3. Attache le PDF aux deux emails
4. Envoie via Gmail SMTP
      ↓
✅ Client et conseiller reçoivent le PDF par email
```

---

## 🧪 Test manuel de l'envoi d'email

Une fois le nouveau mot de passe configuré, testez avec PowerShell :

```powershell
$headers = @{"Content-Type" = "application/json"}

$body = @{
    email_client = "client@example.com"
    email_conseiller = "conseiller@example.com"
    nom_client = "Prénom Nom"
    nom_conseiller = "Conseiller Name"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://127.0.0.1:5006/pdf/envoyer/1" `
    -Method Post `
    -Headers $headers `
    -Body $body
```

**Résultat attendu :**

```json
{
  "success": true,
  "message": "Emails envoyés avec succès"
}
```

---

## 📋 Checklist de vérification

- [ ] Validation en 2 étapes activée sur loyadesign@gmail.com
- [ ] Nouveau mot de passe d'application généré
- [ ] config.py mis à jour avec le nouveau mot de passe
- [ ] SERVICE_PDF redémarré
- [ ] Test manuel réussi
- [ ] Confirmation d'un RDV test → Emails reçus

---

## 🐛 Dépannage

### Problème : "Username and Password not accepted"

**Solution** : Le mot de passe est invalide. Générez-en un nouveau.

### Problème : "Authentication required"

**Solution** : Vérifiez que la validation en 2 étapes est activée.

### Problème : Emails non reçus

**Solution** :

1. Vérifiez les logs du SERVICE_PDF
2. Vérifiez le dossier Spam/Courrier indésirable
3. Vérifiez que les adresses email sont correctes

### Problème : "PDF not found"

**Solution** : Le client doit d'abord remplir le formulaire de consultation avant la confirmation du RDV.

---

## 📝 Notes importantes

- **Sécurité** : Ne partagez JAMAIS votre mot de passe d'application
- **Limite** : Gmail limite à environ 500 emails par jour
- **Taille** : Les PDFs générés font généralement < 100 KB
- **Format** : Les emails sont en HTML avec pièce jointe PDF
- **Délai** : L'envoi prend 2-5 secondes par email

---

**✨ Une fois configuré, le système envoie automatiquement les emails ! Plus besoin d'action manuelle.**
