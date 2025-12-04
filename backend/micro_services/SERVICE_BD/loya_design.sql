DROP DATABASE IF EXISTS loya_design;
CREATE DATABASE loya_design CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE loya_design;
-- ==============================
-- 1. CLIENTS (UTILISATEURS)
-- ==============================
CREATE TABLE clients (
    id_client INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    telephone VARCHAR(20),
    adresse TEXT,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- ==============================
-- 2. ADMINISTRATEURS
-- ==============================
CREATE TABLE administrateurs (
    id_admin INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role VARCHAR(50) DEFAULT 'admin',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- ==============================
-- 3. CONSEILLERS
-- ==============================
CREATE TABLE conseillers (
    id_conseiller INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    specialite VARCHAR(150),
    telephone VARCHAR(20),
    actif TINYINT(1) DEFAULT 1,
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
-- ==============================
-- 4. CATÉGORIES
-- ==============================
CREATE TABLE categories (
    id_categorie INT AUTO_INCREMENT PRIMARY KEY,
    nom VARCHAR(100) NOT NULL
);
-- ==============================
-- 5. PRODUITS
-- ==============================
CREATE TABLE produits (
    id_produit INT AUTO_INCREMENT PRIMARY KEY,
    id_categorie INT,
    nom VARCHAR(150) NOT NULL,
    prix DECIMAL(10, 2) NOT NULL,
    stock INT DEFAULT 0,
    image_url VARCHAR(255),
    FOREIGN KEY (id_categorie) REFERENCES categories(id_categorie)
);
-- ==============================
-- 6. PANIER
-- ==============================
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
-- ==============================
-- 7. COMMANDES
-- ==============================
CREATE TABLE commandes (
    id_commande INT AUTO_INCREMENT PRIMARY KEY,
    id_client INT NOT NULL,
    montant_total DECIMAL(10, 2) NOT NULL,
    statut VARCHAR(50) DEFAULT 'en_attente',
    date_commande TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_client) REFERENCES clients(id_client)
);
CREATE TABLE commande_items (
    id_item_commande INT AUTO_INCREMENT PRIMARY KEY,
    id_commande INT NOT NULL,
    id_produit INT NOT NULL,
    quantite INT NOT NULL,
    prix_unitaire DECIMAL(10, 2) NOT NULL,
    FOREIGN KEY (id_commande) REFERENCES commandes(id_commande),
    FOREIGN KEY (id_produit) REFERENCES produits(id_produit)
);
-- ==============================
-- 8. PAIEMENTS
-- ==============================
CREATE TABLE paiements (
    id_paiement INT AUTO_INCREMENT PRIMARY KEY,
    id_commande INT NOT NULL,
    montant DECIMAL(10, 2) NOT NULL,
    mode_paiement VARCHAR(50),
    statut VARCHAR(50) DEFAULT 'en_attente',
    transaction_id VARCHAR(255),
    date_paiement TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_commande) REFERENCES commandes(id_commande)
);
-- ============================================================
-- 9. TABLE FAVORIS
-- ============================================================
CREATE TABLE IF NOT EXISTS favoris (
    id_favori INT AUTO_INCREMENT PRIMARY KEY,
    id_client INT NOT NULL,
    id_produit INT NOT NULL,
    date_ajout TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (id_client) REFERENCES clients(id_client) ON DELETE CASCADE,
    FOREIGN KEY (id_produit) REFERENCES produits(id_produit) ON DELETE CASCADE,
    UNIQUE KEY unique_favori (id_client, id_produit)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4 COLLATE = utf8mb4_unicode_ci;