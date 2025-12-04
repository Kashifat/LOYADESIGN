# SERVICE PDF - Documentation

## Vue d'ensemble

Le SERVICE_PDF gère la génération de documents PDF pour les formulaires de consultation design. Il permet de créer des PDFs professionnels à partir des informations remplies par les clients lors de la prise de rendez-vous.

## Port

**5006**

## Technologies

- Flask 3.0.0
- ReportLab 4.0.7 (génération PDF)
- MySQL Connector Python
- Pillow (traitement d'images)

## Structure

```
SERVICE_PDF/
├── app.py              # Application Flask principale
├── config.py           # Configuration (port, DB, chemins)
├── controller.py       # Logique métier (génération PDF)
├── route.py            # Routes API
├── migration.sql       # Script de création des tables
├── requirements.txt    # Dépendances Python
├── routes.txt          # Documentation des endpoints
├── test_service.py     # Tests du service
└── pdfs_generes/       # Dossier de stockage des PDFs
```

## Installation

### 1. Créer les tables dans la base de données

```bash
# Connexion à MySQL
mysql -u root -p loya_design < migration.sql
```

### 2. Installer les dépendances

```bash
cd backend/micro_services/SERVICE_PDF
pip install -r requirements.txt
```

### 3. Démarrer le service

```bash
python app.py
```

Le service démarre sur `http://127.0.0.1:5006`

## Tables de la base de données

### documents_pdf

Stocke les références aux PDFs générés.

| Colonne         | Type         | Description                    |
| --------------- | ------------ | ------------------------------ |
| id_document     | INT          | ID unique du document (PK)     |
| id_rdv          | INT          | ID du rendez-vous (FK)         |
| nom_fichier     | VARCHAR(255) | Nom du fichier PDF             |
| chemin_fichier  | VARCHAR(500) | Chemin complet vers le fichier |
| date_generation | DATETIME     | Date de génération             |
| type_document   | VARCHAR(100) | Type (formulaire_consultation) |

### formulaires_consultation

Stocke les données du formulaire de consultation.

| Colonne            | Type          | Description                   |
| ------------------ | ------------- | ----------------------------- |
| id_formulaire      | INT           | ID unique (PK)                |
| id_rdv             | INT           | ID du rendez-vous (FK)        |
| styles_preferes    | TEXT          | Styles sélectionnés (JSON)    |
| couleurs_preferees | TEXT          | Couleurs sélectionnées (JSON) |
| budget_min         | DECIMAL(10,2) | Budget minimum                |
| budget_max         | DECIMAL(10,2) | Budget maximum                |
| pieces_concernees  | TEXT          | Pièces à aménager (JSON)      |
| description_projet | TEXT          | Description détaillée         |
| inspirations       | TEXT          | Sources d'inspiration         |
| contraintes        | TEXT          | Contraintes particulières     |
| priorites          | TEXT          | Priorités du client           |
| date_soumission    | DATETIME      | Date de soumission            |

## Endpoints API

### POST /pdf/generer

Génère un PDF à partir d'un formulaire de consultation.

**Body:**

```json
{
  "id_rdv": 1,
  "formulaire": {
    "styles_preferes": ["Moderne", "Minimaliste"],
    "couleurs_preferees": ["Blanc", "Gris", "Bleu"],
    "budget_min": 5000,
    "budget_max": 15000,
    "pieces_concernees": ["Salon", "Cuisine"],
    "description_projet": "Description détaillée du projet...",
    "inspirations": "Sources d'inspiration...",
    "contraintes": "Contraintes particulières...",
    "priorites": "Priorités du client..."
  }
}
```

**Réponse (200):**

```json
{
  "success": true,
  "id_document": 1,
  "filename": "rdv_1_formulaire_20251120_143022.pdf",
  "url": "http://127.0.0.1:5006/pdfs/rdv_1_formulaire_20251120_143022.pdf",
  "message": "PDF généré avec succès"
}
```

### GET /pdf/document/{id_document}

Récupère les informations d'un document PDF.

**Réponse (200):**

```json
{
  "id_document": 1,
  "id_rdv": 1,
  "nom_fichier": "rdv_1_formulaire_20251120_143022.pdf",
  "chemin_fichier": "/path/to/file.pdf",
  "date_generation": "2025-11-20T14:30:22",
  "type_document": "formulaire_consultation",
  "url": "http://127.0.0.1:5006/pdfs/rdv_1_formulaire_20251120_143022.pdf"
}
```

### GET /pdf/rdv/{id_rdv}

Liste tous les PDFs associés à un rendez-vous.

**Réponse (200):**

```json
[
  {
    "id_document": 1,
    "id_rdv": 1,
    "nom_fichier": "rdv_1_formulaire_20251120_143022.pdf",
    "url": "http://127.0.0.1:5006/pdfs/rdv_1_formulaire_20251120_143022.pdf",
    ...
  }
]
```

### GET /pdf/pdfs/{filename}

Télécharge ou affiche un fichier PDF.

**Réponse:** Fichier PDF (application/pdf)

### GET /pdf/health

Vérification de santé du service.

**Réponse (200):**

```json
{
  "service": "SERVICE_PDF",
  "status": "healthy",
  "port": 5006
}
```

## Utilisation depuis le Frontend

### Service TypeScript

```typescript
import pdfService from "../services/pdfService";

// Générer un PDF
const formulaire = {
  styles_preferes: ["Moderne", "Minimaliste"],
  couleurs_preferees: ["Blanc", "Gris"],
  budget_min: 5000,
  budget_max: 15000,
  pieces_concernees: ["Salon"],
  description_projet: "Mon projet...",
};

const response = await pdfService.genererPDF(idRdv, formulaire);
console.log(response.url); // URL du PDF généré

// Lister les PDFs d'un RDV
const documents = await pdfService.getDocumentsRdv(idRdv);

// Ouvrir un PDF dans un nouvel onglet
pdfService.ouvrirPDF(filename);

// Télécharger un PDF
pdfService.telechargerPDF(filename, "mon-formulaire.pdf");
```

## Structure du PDF généré

Le PDF généré contient :

1. **En-tête**

   - Titre "Formulaire de Consultation Design"
   - Logo et branding Loya Design

2. **Informations Client**

   - Nom complet
   - Email, téléphone
   - Date et heure du RDV

3. **Conseiller Assigné**

   - Nom du conseiller
   - Spécialité

4. **Préférences de Style**

   - Styles sélectionnés
   - Couleurs préférées

5. **Budget**

   - Fourchette budgétaire (min - max)

6. **Pièces Concernées**

   - Liste des pièces à aménager

7. **Description du Projet**

   - Description détaillée du client

8. **Inspirations**

   - Sources d'inspiration

9. **Contraintes**

   - Contraintes techniques, budgétaires, temporelles

10. **Priorités**

    - Priorités classées par ordre d'importance

11. **Pied de page**
    - Date et heure de génération
    - Mention "Loya Design"

## Tests

```bash
# Lancer les tests
python test_service.py
```

## Intégration avec le GATEWAY

Le SERVICE_PDF est accessible via le GATEWAY sur :

```
http://127.0.0.1:9000/api/pdf/*
```

Toutes les routes sont automatiquement proxifiées par le GATEWAY.

## Sécurité et Performance

- Les PDFs sont stockés localement dans `pdfs_generes/`
- Chaque fichier a un nom unique avec timestamp
- Les métadonnées sont stockées en base de données
- Support de la suppression en cascade (si RDV supprimé, PDFs associés aussi)

## Évolutions futures possibles

1. **Envoi par email** : Envoyer automatiquement le PDF au client et au conseiller
2. **Signature électronique** : Permettre la signature du document
3. **Templates personnalisés** : Différents modèles de PDF selon le type de consultation
4. **Compression** : Optimiser la taille des PDFs
5. **Stockage cloud** : Migrer vers S3 ou autre service cloud
6. **Watermark** : Ajouter un filigrane de sécurité
7. **Export multi-format** : Générer aussi en DOCX, HTML, etc.

## Support

Pour toute question sur le SERVICE_PDF, consultez la documentation technique ou contactez l'équipe de développement.
