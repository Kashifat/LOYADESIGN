-- ============================================
-- SCRIPT D'INSERTION DE 25 PRODUITS
-- Base de données: noya_design_db
-- Table: produits
-- ============================================
-- MEUBLES DE SALON (8 produits)
-- id_categorie: 1 pour Meubles, 2 pour Décoration, 3 pour Éclairage, 4 pour Textiles
INSERT INTO produits (id_categorie, nom, prix, stock, image_url)
VALUES (
        1,
        'Canapé Moderne 3 Places',
        1299.99,
        15,
        'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800'
    ),
    (
        1,
        'Fauteuil Scandinave',
        449.99,
        30,
        'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800'
    ),
    (
        1,
        'Table Basse Industrielle',
        389.99,
        20,
        'https://images.unsplash.com/photo-1532372320572-cda25653a26d?w=800'
    ),
    (
        1,
        'Bibliothèque Murale',
        599.99,
        12,
        'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800'
    ),
    (
        1,
        'Buffet Vintage',
        899.99,
        8,
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800'
    ),
    (
        1,
        'Console Entrée',
        679.99,
        18,
        'https://images.unsplash.com/photo-1617104678098-de229db51175?w=800'
    ),
    (
        1,
        'Tabouret de Bar Set de 2',
        259.99,
        25,
        'https://images.unsplash.com/photo-1503602642458-232111445657?w=800'
    ),
    (
        1,
        'Bureau en L',
        749.99,
        10,
        'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800'
    );
-- DÉCORATION (8 produits)
INSERT INTO produits (id_categorie, nom, prix, stock, image_url)
VALUES (
        2,
        'Vase Céramique Artisanal',
        89.99,
        45,
        'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800'
    ),
    (
        2,
        'Miroir Rond Doré',
        199.99,
        22,
        'https://images.unsplash.com/photo-1618220179428-22790b461013?w=800'
    ),
    (
        2,
        'Set de 3 Cadres Photo',
        49.99,
        60,
        'https://images.unsplash.com/photo-1513519245088-0e12902e35ca?w=800'
    ),
    (
        2,
        'Horloge Murale Design',
        79.99,
        35,
        'https://images.unsplash.com/photo-1563861826100-9cb868fdbe1c?w=800'
    ),
    (
        2,
        'Sculpture Abstraite',
        159.99,
        15,
        'https://images.unsplash.com/photo-1580910365203-a1e99809c57e?w=800'
    ),
    (
        2,
        'Plateau Décoratif Marbre',
        119.99,
        28,
        'https://images.unsplash.com/photo-1615529182904-14819c35db37?w=800'
    ),
    (
        2,
        'Bougeoirs Set de 3',
        69.99,
        40,
        'https://images.unsplash.com/photo-1602874801006-94c78fb88ce9?w=800'
    ),
    (
        2,
        'Panier Tressé Déco',
        54.99,
        50,
        'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800'
    );
-- ÉCLAIRAGE (5 produits)
INSERT INTO produits (id_categorie, nom, prix, stock, image_url)
VALUES (
        3,
        'Suspension LED Moderne',
        229.99,
        32,
        'https://images.unsplash.com/photo-1540932239986-30128078f3c5?w=800'
    ),
    (
        3,
        'Lampe de Table Tactile',
        89.99,
        55,
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=800'
    ),
    (
        3,
        'Lampadaire Arc',
        349.99,
        18,
        'https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?w=800'
    ),
    (
        3,
        'Guirlande LED Décorative',
        34.99,
        80,
        'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?w=800'
    ),
    (
        3,
        'Applique Murale Design',
        129.99,
        42,
        'https://images.unsplash.com/photo-1565538810643-b5bdb714032a?w=800'
    );
-- TEXTILES (4 produits)
INSERT INTO produits (id_categorie, nom, prix, stock, image_url)
VALUES (
        4,
        'Coussin Velours Premium',
        39.99,
        100,
        'https://images.unsplash.com/photo-1584100936595-c0654b55a2e2?w=800'
    ),
    (
        4,
        'Plaid Laine Mérinos',
        119.99,
        45,
        'https://images.unsplash.com/photo-1584720537666-1e02a0480c21?w=800'
    ),
    (
        4,
        'Tapis Berbère',
        399.99,
        16,
        'https://images.unsplash.com/photo-1600166898405-da9535204843?w=800'
    ),
    (
        4,
        'Rideaux Occultants Set',
        89.99,
        38,
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=800'
    );
-- ============================================
-- FIN DU SCRIPT - 25 PRODUITS INSÉRÉS
-- ============================================