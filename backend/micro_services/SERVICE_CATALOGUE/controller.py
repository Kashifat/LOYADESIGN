from config import get_conn

# =====================================================
# CRUD CATEGORIES
# =====================================================

def ajouter_categorie(data):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        INSERT INTO categories (nom)
        VALUES (%s)
    """, (data["nom"],))
    conn.commit()
    cid = cur.lastrowid
    conn.close()
    return cid


def lister_categories():
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM categories")
    rows = cur.fetchall()
    conn.close()
    return rows


def obtenir_categorie(id_categorie):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM categories WHERE id_categorie = %s", (id_categorie,))
    row = cur.fetchone()
    conn.close()
    return row


def modifier_categorie(id_categorie, data):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    champs = ", ".join([f"{k}=%s" for k in data.keys()])
    valeurs = list(data.values())
    valeurs.append(id_categorie)
    cur.execute(f"UPDATE categories SET {champs} WHERE id_categorie = %s", valeurs)
    conn.commit()
    conn.close()
    return True


def supprimer_categorie(id_categorie):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM categories WHERE id_categorie = %s", (id_categorie,))
    conn.commit()
    conn.close()
    return True


# =====================================================
#  CRUD PRODUITS
# =====================================================

def ajouter_produit(data):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        INSERT INTO produits
        (id_categorie, nom, description, prix, stock, image_url, unite)
        VALUES (%s, %s, %s, %s, %s, %s, %s)
    """, (
        data["id_categorie"],
        data["nom"],
        data.get("description", ""),
        data["prix"],
        data["stock"],
        data.get("image_url"),
        data.get("unite", "unité")
    ))
    conn.commit()
    pid = cur.lastrowid
    conn.close()
    return pid


def lister_produits():
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT p.id_produit, p.id_categorie, p.nom, p.description, p.prix, 
               p.stock, p.image_url, p.unite, c.nom as nom_categorie
        FROM produits p
        LEFT JOIN categories c ON p.id_categorie = c.id_categorie
    """)
    rows = cur.fetchall()
    conn.close()
    return rows


def obtenir_produit(id_produit):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT p.id_produit, p.id_categorie, p.nom, p.description, p.prix, 
               p.stock, p.image_url, p.unite, c.nom as nom_categorie
        FROM produits p
        LEFT JOIN categories c ON p.id_categorie = c.id_categorie
        WHERE p.id_produit = %s
    """, (id_produit,))
    row = cur.fetchone()
    conn.close()
    return row


def modifier_produit(id_produit, data):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    champs = ", ".join([f"{k}=%s" for k in data.keys()])
    valeurs = list(data.values())
    valeurs.append(id_produit)
    cur.execute(f"UPDATE produits SET {champs} WHERE id_produit = %s", valeurs)
    conn.commit()
    conn.close()
    return True


def supprimer_produit(id_produit):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM produits WHERE id_produit = %s", (id_produit,))
    conn.commit()
    conn.close()
    return True


def rechercher_produits(nom="", id_categorie=None, prix_min=None, prix_max=None):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    query = "SELECT * FROM produits WHERE 1=1"
    params = []

    if nom:
        query += " AND nom LIKE %s"
        params.append(f"%{nom}%")

    if id_categorie:
        query += " AND id_categorie = %s"
        params.append(id_categorie)

    if prix_min is not None:
        query += " AND prix >= %s"
        params.append(prix_min)

    if prix_max is not None:
        query += " AND prix <= %s"
        params.append(prix_max)

    cur.execute(query, params)
    rows = cur.fetchall()
    conn.close()
    return rows


def lister_produits_par_categorie(id_categorie):
    """Récupère tous les produits d'une catégorie donnée"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM produits WHERE id_categorie = %s", (id_categorie,))
    rows = cur.fetchall()
    conn.close()
    return rows


# =====================================================
# =====================================================
# FAVORIS
# =====================================================

def ajouter_favori(data):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        INSERT INTO favoris (id_client, id_produit, date_ajout)
        VALUES (%s, %s, %s)
    """, (
        data["id_client"],
        data["id_produit"],
        data["date_ajout"]
    ))
    conn.commit()
    fid = cur.lastrowid
    conn.close()
    return fid

def lister_favoris_utilisateur(id_client):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT f.*, p.nom, p.prix, p.image_url
        FROM favoris f
        JOIN produits p ON f.id_produit = p.id_produit
        WHERE f.id_client = %s
    """, (id_client,))
    rows = cur.fetchall()
    conn.close()
    return rows

def supprimer_favori(id_favori):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("DELETE FROM favoris WHERE id_favori = %s", (id_favori,))
    conn.commit()
    conn.close()
    return True

def supprimer_favori_par_utilisateur_produit(id_client, id_produit):
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        DELETE FROM favoris
        WHERE id_client = %s AND id_produit = %s
    """, (id_client, id_produit))
    conn.commit()
    conn.close()
    return True


