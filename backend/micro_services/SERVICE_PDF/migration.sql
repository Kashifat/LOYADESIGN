-- Création de la table pour stocker les références aux documents PDF générés
CREATE TABLE IF NOT EXISTS documents_pdf (
    id_document INT AUTO_INCREMENT PRIMARY KEY,
    id_rdv INT NOT NULL,
    nom_fichier VARCHAR(255) NOT NULL,
    chemin_fichier VARCHAR(500) NOT NULL,
    date_generation DATETIME DEFAULT CURRENT_TIMESTAMP,
    type_document VARCHAR(100) DEFAULT 'formulaire_consultation',
    donnees_formulaire JSON COMMENT 'Données du formulaire stockées en JSON',
    INDEX idx_rdv (id_rdv),
    INDEX idx_date (date_generation)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;