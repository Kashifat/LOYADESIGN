from config import get_conn, hash_pass, verify_pass

# =====================================================
#  CRUD CLIENTS
# =====================================================

def creer_client(data):
    """Inscription d'un nouveau client"""
    mot_de_passe_clair = data["mot_de_passe"]
    mot_de_passe_hash = hash_pass(mot_de_passe_clair)

    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
        INSERT INTO clients (nom, prenom, email, mot_de_passe, telephone, adresse)
        VALUES (%s, %s, %s, %s, %s, %s)
    """, (
        data["nom"],
        data["prenom"],
        data["email"],
        mot_de_passe_hash,
        data.get("telephone"),
        data.get("adresse"),
    ))

    conn.commit()
    conn.close()
    return {"message": "Compte créé avec succès !"}


def lister_clients():
    """Liste tous les clients"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM clients")
    rows = cur.fetchall()
    conn.close()
    return rows


def obtenir_client(id):
    """Obtenir un client par son ID"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM clients WHERE id_client = %s", (id,))
    row = cur.fetchone()
    conn.close()
    return row


def modifier_client(id, data):
    """Modifier les informations d'un client"""
    conn = get_conn()
    cur = conn.cursor()

    if "mot_de_passe" in data:
        data["mot_de_passe"] = hash_pass(data["mot_de_passe"])

    champs = ", ".join([f"{k}=%s" for k in data.keys()])
    valeurs = list(data.values())
    valeurs.append(id)

    cur.execute(f"UPDATE clients SET {champs} WHERE id_client = %s", valeurs)
    conn.commit()
    conn.close()
    return True


def supprimer_client(id):
    """Supprimer un client et toutes ses données associées"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        # 1. Supprimer les favoris (si la table existe)
        try:
            cur.execute("DELETE FROM favoris WHERE id_client = %s", (id,))
        except Exception:
            pass  # Table n'existe pas
        
        # 2. Supprimer les items du panier
        try:
            cur.execute("""
                DELETE FROM panier_items 
                WHERE id_panier IN (SELECT id_panier FROM paniers WHERE id_client = %s)
            """, (id,))
        except Exception:
            pass
        
        # 3. Supprimer le panier
        try:
            cur.execute("DELETE FROM paniers WHERE id_client = %s", (id,))
        except Exception:
            pass
        
        # 4. Supprimer les détails des commandes
        try:
            cur.execute("""
                DELETE FROM commande_items 
                WHERE id_commande IN (SELECT id_commande FROM commandes WHERE id_client = %s)
            """, (id,))
        except Exception:
            pass
        
        # 5. Supprimer les paiements liés aux commandes
        try:
            cur.execute("""
                DELETE FROM paiements 
                WHERE id_commande IN (SELECT id_commande FROM commandes WHERE id_client = %s)
            """, (id,))
        except Exception:
            pass
        
        # 6. Supprimer les commandes
        try:
            cur.execute("DELETE FROM commandes WHERE id_client = %s", (id,))
        except Exception:
            pass
        
        # 7. Supprimer les documents PDF liés aux rendez-vous (si la table existe)
        try:
            cur.execute("""
                DELETE FROM documents_pdf 
                WHERE id_rdv IN (SELECT id_rdv FROM rendez_vous WHERE id_client = %s)
            """, (id,))
        except Exception:
            pass
        
        # 8. Supprimer les rendez-vous (si la table existe)
        try:
            cur.execute("DELETE FROM rendez_vous WHERE id_client = %s", (id,))
        except Exception:
            pass
        
        # 9. Finalement, supprimer le client
        cur.execute("DELETE FROM clients WHERE id_client = %s", (id,))
        
        conn.commit()
        print(f"✅ Client {id} et ses données supprimés avec succès")
        return True
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Erreur lors de la suppression du client {id}: {str(e)}")
        raise e
    finally:
        conn.close()


def supprimer_compte_client(id):
    return supprimer_client(id)


def connexion_client(email, mot_de_passe):
    """Authentification d'un client"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM clients WHERE email = %s", (email,))
    row = cur.fetchone()
    conn.close()

    if row and verify_pass(mot_de_passe, row["mot_de_passe"]):
        return row

    return None


def rechercher_client(nom="", email=""):
    """Rechercher des clients par nom ou email"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT * FROM clients
        WHERE nom LIKE %s OR email LIKE %s
    """, (f"%{nom}%", f"%{email}%"))
    rows = cur.fetchall()
    conn.close()
    return rows


# =====================================================
# CRUD ADMINISTRATEURS
# =====================================================

def ajouter_admin(data):
    """Créer un nouveau administrateur"""
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
    INSERT INTO administrateurs (nom, prenom, email, mot_de_passe, role)
    VALUES (%s, %s, %s, %s, %s)
    """, (
        data["nom"], 
        data["prenom"], 
        data["email"],
        hash_pass(data["mot_de_passe"]),
        data.get("role", "admin")
    ))

    conn.commit()
    aid = cur.lastrowid
    conn.close()
    return aid


def lister_admins():
    """Liste tous les administrateurs"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM administrateurs")
    rows = cur.fetchall()
    conn.close()
    return rows


def modifier_admin(id, data):
    """Modifier les informations d'un administrateur"""
    conn = get_conn()
    cur = conn.cursor()

    if "mot_de_passe" in data:
        data["mot_de_passe"] = hash_pass(data["mot_de_passe"])

    champs = ", ".join([f"{k}=%s" for k in data.keys()])
    valeurs = list(data.values())
    valeurs.append(id)

    cur.execute(f"UPDATE administrateurs SET {champs} WHERE id_admin = %s", valeurs)
    conn.commit()
    conn.close()
    return True


def supprimer_admin(id):
    """Supprimer un administrateur"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        # Vérifier que l'admin existe
        cur.execute("SELECT COUNT(*) as count FROM administrateurs WHERE id_admin = %s", (id,))
        result = cur.fetchone()
        
        if result[0] == 0:
            conn.close()
            raise Exception(f"Administrateur avec ID {id} introuvable")
        
        # Supprimer l'admin
        cur.execute("DELETE FROM administrateurs WHERE id_admin = %s", (id,))
        conn.commit()
        print(f"✅ Administrateur {id} supprimé avec succès")
        return True
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Erreur lors de la suppression de l'admin {id}: {str(e)}")
        raise e
    finally:
        conn.close()


def connexion_admin(email, mot_de_passe):
    """Authentification d'un administrateur"""
    print(f"[DEBUG] connexion_admin - Email: {email}")
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM administrateurs WHERE email = %s", (email,))
    row = cur.fetchone()
    conn.close()

    if row:
        print(f"[DEBUG] Admin trouvé - ID: {row['id_admin']}, Nom: {row['nom']}")
        if verify_pass(mot_de_passe, row["mot_de_passe"]):
            print(f"[DEBUG] Mot de passe correct!")
            return row
        else:
            print(f"[DEBUG] Mot de passe incorrect")
    else:
        print(f"[DEBUG] Aucun admin trouvé avec cet email")

    return None


# =====================================================
#  CRUD CONSEILLERS
# =====================================================

def ajouter_conseiller(data):
    """Créer un nouveau conseiller"""
    conn = get_conn()
    cur = conn.cursor()

    cur.execute("""
    INSERT INTO conseillers (nom, prenom, email, mot_de_passe, specialite, telephone)
    VALUES (%s, %s, %s, %s, %s, %s)
    """, (
        data["nom"], 
        data["prenom"], 
        data["email"],
        hash_pass(data["mot_de_passe"]),
        data.get("specialite"),
        data.get("telephone")
    ))

    conn.commit()
    cid = cur.lastrowid
    conn.close()
    return cid


def lister_conseillers():
    """Liste tous les conseillers"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM conseillers")
    rows = cur.fetchall()
    conn.close()
    return rows


def obtenir_conseiller(id):
    """Obtenir un conseiller par son ID"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM conseillers WHERE id_conseiller = %s", (id,))
    row = cur.fetchone()
    conn.close()
    return row


def modifier_conseiller(id, data):
    """Modifier les informations d'un conseiller"""
    conn = get_conn()
    cur = conn.cursor()

    if "mot_de_passe" in data:
        data["mot_de_passe"] = hash_pass(data["mot_de_passe"])

    champs = ", ".join([f"{k}=%s" for k in data.keys()])
    valeurs = list(data.values())
    valeurs.append(id)

    cur.execute(f"UPDATE conseillers SET {champs} WHERE id_conseiller = %s", valeurs)
    conn.commit()
    conn.close()
    return True


def supprimer_conseiller(id):
    """Supprimer un conseiller et ses données associées"""
    conn = get_conn()
    cur = conn.cursor()
    
    try:
        # 1. Supprimer les disponibilités du conseiller (si la table existe)
        try:
            cur.execute("DELETE FROM disponibilites_conseiller WHERE id_conseiller = %s", (id,))
        except Exception:
            pass
        
        # 2. Supprimer les documents PDF liés aux rendez-vous du conseiller (si la table existe)
        try:
            cur.execute("""
                DELETE FROM documents_pdf 
                WHERE id_rdv IN (SELECT id_rdv FROM rendez_vous WHERE id_conseiller = %s)
            """, (id,))
        except Exception:
            pass
        
        # 3. Supprimer les rendez-vous du conseiller (si la table existe)
        try:
            cur.execute("DELETE FROM rendez_vous WHERE id_conseiller = %s", (id,))
        except Exception:
            pass
        
        # 4. Finalement, supprimer le conseiller
        cur.execute("DELETE FROM conseillers WHERE id_conseiller = %s", (id,))
        
        conn.commit()
        print(f"✅ Conseiller {id} et ses données supprimés avec succès")
        return True
        
    except Exception as e:
        conn.rollback()
        print(f"❌ Erreur lors de la suppression du conseiller {id}: {str(e)}")
        raise e
    finally:
        conn.close()


def supprimer_compte_conseiller(id):
    return supprimer_conseiller(id)


def connexion_conseiller(email, mot_de_passe):
    """Authentification d'un conseiller"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM conseillers WHERE email = %s", (email,))
    row = cur.fetchone()
    conn.close()

    if row and verify_pass(mot_de_passe, row["mot_de_passe"]):
        return row

    return None


def rechercher_conseiller(nom="", email=""):
    """Rechercher des conseillers par nom ou email"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("""
        SELECT * FROM conseillers
        WHERE nom LIKE %s OR email LIKE %s
    """, (f"%{nom}%", f"%{email}%"))
    rows = cur.fetchall()
    conn.close()
    return rows


def connexion_auto(email, mot_de_passe):
    """
    Détection automatique du type d'utilisateur
    Essaie l'authentification dans l'ordre : admin → conseiller → client
    Retourne un dict avec 'user' et 'type' si trouvé, sinon None
    """
    print(f"[DEBUG] connexion_auto - Email: {email}")
    
    # 1. Vérifier dans administrateurs
    user = connexion_admin(email, mot_de_passe)
    if user:
        print(f"[DEBUG] Connecté en tant qu'admin")
        return {"user": user, "type": "admin"}
    
    # 2. Vérifier dans conseillers
    user = connexion_conseiller(email, mot_de_passe)
    if user:
        print(f"[DEBUG] Connecté en tant que conseiller")
        return {"user": user, "type": "conseiller"}
    
    # 3. Vérifier dans clients
    user = connexion_client(email, mot_de_passe)
    if user:
        print(f"[DEBUG] Connecté en tant que client")
        return {"user": user, "type": "client"}
    
    print(f"[DEBUG] Aucune correspondance trouvée")
    return None
