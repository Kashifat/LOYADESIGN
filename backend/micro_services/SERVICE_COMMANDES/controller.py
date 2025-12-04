from config import get_conn

# =====================================================
# CRUD PANIER
# =====================================================

def ajouter_au_panier(data):
    """Ajoute un produit au panier d'un client"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    
    # Vérifier si le client a déjà un panier
    cur.execute("SELECT id_panier FROM paniers WHERE id_client = %s", (data["id_client"],))
    panier = cur.fetchone()
    
    if not panier:
        # Créer un nouveau panier pour ce client
        cur.execute("INSERT INTO paniers (id_client) VALUES (%s)", (data["id_client"],))
        conn.commit()
        id_panier = cur.lastrowid
    else:
        id_panier = panier["id_panier"]
    
    # Vérifier si le produit existe déjà dans le panier
    cur.execute("""
        SELECT id_item, quantite FROM panier_items 
        WHERE id_panier = %s AND id_produit = %s
    """, (id_panier, data["id_produit"]))
    item_existant = cur.fetchone()
    
    if item_existant:
        # Mettre à jour la quantité
        nouvelle_quantite = item_existant["quantite"] + data.get("quantite", 1)
        cur.execute("""
            UPDATE panier_items 
            SET quantite = %s 
            WHERE id_item = %s
        """, (nouvelle_quantite, item_existant["id_item"]))
    else:
        # Ajouter un nouvel item
        cur.execute("""
            INSERT INTO panier_items (id_panier, id_produit, quantite)
            VALUES (%s, %s, %s)
        """, (id_panier, data["id_produit"], data.get("quantite", 1)))
    
    conn.commit()
    conn.close()
    return id_panier


def lister_panier_utilisateur(id_client):
    """Liste tous les items du panier d'un client avec les infos produits"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT 
            pi.id_item,
            pi.id_panier, 
            pi.id_produit, 
            pi.quantite, 
            p.date_creation,
            prod.nom as nom_produit,
            prod.prix,
            prod.image_url
        FROM paniers p
        JOIN panier_items pi ON p.id_panier = pi.id_panier
        LEFT JOIN produits prod ON pi.id_produit = prod.id_produit
        WHERE p.id_client = %s
    """, (id_client,))
    rows = cur.fetchall()
    conn.close()
    return rows


def supprimer_du_panier(id_item):
    """Supprime un item du panier"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM panier_items WHERE id_item = %s", (id_item,))
    conn.commit()
    conn.close()
    return True


def vider_panier_utilisateur(id_client):
    """Vide tous les items du panier d'un client"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    
    # Récupérer l'id du panier
    cur.execute("SELECT id_panier FROM paniers WHERE id_client = %s", (id_client,))
    panier = cur.fetchone()
    
    if panier:
        # Supprimer tous les items du panier
        cur.execute("DELETE FROM panier_items WHERE id_panier = %s", (panier["id_panier"],))
        conn.commit()
    
    conn.close()
    return True

# =====================================================
# CRUD COMMANDES
# =====================================================

def creer_commande(data):
    """Crée une nouvelle commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        INSERT INTO commandes (id_client, montant_total, statut, date_commande)
        VALUES (%s, %s, %s, %s)
    """, (
        data["id_client"],
        data["montant_total"],
        data.get("statut", "en_attente"),
        data.get("date_commande")
    ))
    conn.commit()
    cid = cur.lastrowid
    conn.close()
    return cid


def lister_commandes_utilisateur(id_client):
    """Liste toutes les commandes d'un client"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT *
        FROM commandes
        WHERE id_client = %s
        ORDER BY date_commande DESC
    """, (id_client,))
    rows = cur.fetchall()
    conn.close()
    return rows


def mettre_a_jour_statut_commande(id_commande, nouveau_statut):
    """Met à jour le statut d'une commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        UPDATE commandes
        SET statut = %s
        WHERE id_commande = %s
    """, (nouveau_statut, id_commande))
    conn.commit()
    conn.close()
    return True


def supprimer_commande(id_commande):
    """Supprime une commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM commandes WHERE id_commande = %s", (id_commande,))
    conn.commit()
    conn.close()
    return True


# =====================================================
# DETAILS COMMANDES (commande_items)
# =====================================================

def ajouter_detail_commande(data):
    """Ajoute un item à une commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        INSERT INTO commande_items (
            id_commande, id_produit, quantite, prix_unitaire
        )
        VALUES (%s, %s, %s, %s)
    """, (
        data["id_commande"],
        data["id_produit"],
        data["quantite"],
        data["prix_unitaire"]
    ))
    conn.commit()
    dcid = cur.lastrowid
    conn.close()
    return dcid


def modifier_detail_commande(id_item_commande, quantite, prix_unitaire):
    """Modifie un item de commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        UPDATE commande_items
        SET quantite = %s, prix_unitaire = %s
        WHERE id_item_commande = %s
    """, (quantite, prix_unitaire, id_item_commande))
    conn.commit()
    conn.close()
    return True


def lister_details_commande(id_commande):
    """Liste tous les items d'une commande avec les noms des produits"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT 
            ci.id_item_commande,
            ci.id_commande,
            ci.id_produit,
            ci.quantite,
            ci.prix_unitaire,
            (ci.quantite * ci.prix_unitaire) as sous_total,
            p.nom as nom_produit
        FROM commande_items ci
        LEFT JOIN produits p ON ci.id_produit = p.id_produit
        WHERE ci.id_commande = %s
    """, (id_commande,))
    rows = cur.fetchall()
    conn.close()
    return rows


def supprimer_detail_commande(id_item_commande):
    """Supprime un item de commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM commande_items WHERE id_item_commande = %s", (id_item_commande,))
    conn.commit()
    conn.close()
    return True
