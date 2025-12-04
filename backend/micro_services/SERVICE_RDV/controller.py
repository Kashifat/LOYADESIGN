from config import get_conn, get_dict_cursor
import requests
from datetime import datetime

# ==============================================
# Configuration : URL du service AUTH
# ==============================================
SERVICE_AUTH_URL = "http://127.0.0.1:5001"

# =====================================================
# LECTURE CONSEILLERS (depuis SERVICE_AUTHENTIFICATION)
# =====================================================

def lister_conseillers():
    """
    Appelle le service AUTH pour récupérer la liste des conseillers.
    (utilisé éventuellement côté front ou pour contrôle, mais
    la disponibilité vient maintenant de la table disponibilites_conseiller)
    """
    try:
        response = requests.get(f"{SERVICE_AUTH_URL}/utilisateurs/conseillers/")
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        print(f"Erreur lors de la récupération des conseillers: {e}")
        return []


def obtenir_conseiller(id_conseiller: int):
    """
    Appelle le service AUTH pour récupérer un conseiller par son ID.
    """
    try:
        response = requests.get(
            f"{SERVICE_AUTH_URL}/utilisateurs/conseillers/recherche/{id_conseiller}"
        )
        response.raise_for_status()
        return response.json()
    except requests.RequestException as e:
        print(f"Erreur lors de la récupération du conseiller: {e}")
        return None


# =====================================================
# DISPONIBILITES (nouveau modèle)
# =====================================================

def lister_disponibilites(id_conseiller: int | None = None,
                          date_jour: str | None = None,
                          seulement_actives: bool = True):
    """
    Liste les disponibilités depuis la table disponibilites_conseiller.

    Paramètres optionnels :
      - id_conseiller : filtrer par conseiller
      - date_jour : 'YYYY-MM-DD'
      - seulement_actives : True -> WHERE actif = TRUE
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)

    clauses = []
    params = []

    if id_conseiller is not None:
        clauses.append("id_conseiller = %s")
        params.append(id_conseiller)

    if date_jour is not None:
        clauses.append("date_jour = %s")
        params.append(date_jour)

    if seulement_actives:
        clauses.append("actif = TRUE")

    where_sql = ""
    if clauses:
        where_sql = "WHERE " + " AND ".join(clauses)

    sql = f"""
        SELECT *
        FROM disponibilites_conseiller
        {where_sql}
        ORDER BY date_jour ASC, heure_debut ASC
    """

    cur.execute(sql, tuple(params))
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


# =====================================================
# LOGIQUE RENDEZ-VOUS AUTOMATIQUE (nouveau schéma)
# =====================================================

def creer_rendez_vous_auto(data: dict):
    """
    Crée un rendez-vous à partir d'une disponibilité choisie.

    Nouveau modèle :

    data attend :
    {
        "id_client": int,
        "id_disponibilite": int,
        "canal": "en_ligne" ou "en_magasin" (optionnel, défaut: 'en_ligne'),
        "commentaire_client": str (optionnel)
    }

    Retourne (id_rdv, code_erreur, id_conseiller):

      - si OK :
          (id_rdv, None, id_conseiller)

      - si la disponibilité n'existe pas ou n'est plus active :
          (None, "DISPONIBILITE_INVALIDE", None)

      - si le créneau est déjà réservé (rendez-vous existant actif) :
          (None, "CRENEAU_DEJA_RESERVE", None)
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)

    try:
        # 1) Vérifier que la disponibilité existe et est active
        cur.execute(
            """
            SELECT *
            FROM disponibilites_conseiller
            WHERE id_disponibilite = %s
              AND actif = TRUE
            """,
            (data["id_disponibilite"],)
        )
        dispo = cur.fetchone()

        if not dispo:
            cur.close()
            conn.close()
            return None, "DISPONIBILITE_INVALIDE", None

        id_conseiller = dispo["id_conseiller"]
        date_jour = dispo["date_jour"]        # type date
        heure_debut = dispo["heure_debut"]    # type time

        # Construire un TIMESTAMP complet pour la table rendez_vous
        # date_rdv = 'YYYY-MM-DD HH:MM:SS'
        date_rdv_str = f"{date_jour} {heure_debut}"
        date_rdv = datetime.fromisoformat(date_rdv_str)

        # 2) Vérifier que ce créneau n'est pas déjà occupé par un RDV actif
        cur.execute(
            """
            SELECT 1
            FROM rendez_vous
            WHERE id_conseiller = %s
              AND date_rdv = %s
              AND statut IN ('en_attente', 'confirme', 'termine')
            """,
            (id_conseiller, date_rdv)
        )
        occupe = cur.fetchone()
        if occupe:
            cur.close()
            conn.close()
            return None, "CRENEAU_DEJA_RESERVE", None

        # 3) Créer le rendez-vous
        commentaire = data.get("commentaire_client")
        canal = data.get("canal", "en_ligne")

        cur.execute(
            """
            INSERT INTO rendez_vous (
                id_client,
                id_conseiller,
                date_rdv,
                duree,
                canal,
                statut,
                commentaire_client
            )
            VALUES (%s, %s, %s, %s, %s, 'en_attente', %s)
            RETURNING id_rdv
            """,
            (
                data["id_client"],
                id_conseiller,
                date_rdv,
                60,          # durée fixe 1h
                canal,
                commentaire
            )
        )

        res = cur.fetchone()
        id_rdv = res["id_rdv"]

        # 4) Marquer la disponibilité comme non active (plus réservable)
        cur.execute(
            """
            UPDATE disponibilites_conseiller
            SET actif = FALSE
            WHERE id_disponibilite = %s
            """,
            (data["id_disponibilite"],)
        )

        conn.commit()
        cur.close()
        conn.close()
        return id_rdv, None, id_conseiller

    except Exception as e:
        conn.rollback()
        cur.close()
        conn.close()
        print(f"Erreur lors de la création du rendez-vous : {e}")
        return None, "ERREUR_INTERNE", None


def creer_rendez_vous_direct(data: dict):
    """
    Crée un rendez-vous directement avec date/heure/conseiller
    sans passer par le système de disponibilités.
    
    data attend :
    {
        "id_client": int,
        "date_rdv": "YYYY-MM-DD HH:MM:SS",
        "id_conseiller": int,
        "duree": int (minutes),
        "canal": "en_ligne" | "en_magasin",
        "commentaire_client": str (optionnel)
    }
    
    Retourne (id_rdv, code_erreur):
      - si OK : (id_rdv, None)
      - si le créneau est déjà réservé : (None, "CRENEAU_DEJA_RESERVE")
      - erreur interne : (None, "ERREUR_INTERNE")
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)

    try:
        date_rdv = datetime.fromisoformat(data["date_rdv"])
        id_conseiller = data["id_conseiller"]
        
        # Vérifier que ce créneau n'est pas déjà occupé
        cur.execute(
            """
            SELECT 1
            FROM rendez_vous
            WHERE id_conseiller = %s
              AND date_rdv = %s
              AND statut IN ('en_attente', 'confirme', 'termine')
            """,
            (id_conseiller, date_rdv)
        )
        occupe = cur.fetchone()
        if occupe:
            cur.close()
            conn.close()
            return None, "CRENEAU_DEJA_RESERVE"

        # Créer le rendez-vous
        commentaire = data.get("commentaire_client")
        canal = data.get("canal", "en_ligne")
        duree = data.get("duree", 60)

        cur.execute(
            """
            INSERT INTO rendez_vous (
                id_client,
                id_conseiller,
                date_rdv,
                duree,
                canal,
                statut,
                commentaire_client
            )
            VALUES (%s, %s, %s, %s, %s, 'en_attente', %s)
            RETURNING id_rdv
            """,
            (
                data["id_client"],
                id_conseiller,
                date_rdv,
                duree,
                canal,
                commentaire
            )
        )

        res = cur.fetchone()
        id_rdv = res["id_rdv"]

        conn.commit()
        cur.close()
        conn.close()
        return id_rdv, None

    except Exception as e:
        conn.rollback()
        cur.close()
        conn.close()
        print(f"Erreur lors de la création du rendez-vous direct : {e}")
        return None, "ERREUR_INTERNE"


# =====================================================
# LECTURE DES RENDEZ-VOUS (nouveau schéma)
# =====================================================

def lister_rendez_vous():
    """
    Liste tous les rendez-vous, avec info sur date_jour / heure_debut
    via un JOIN sur disponibilites_conseiller (quand c'est possible).
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)

    # On reconstruit la date et l'heure à partir de date_rdv,
    # mais on essaie aussi de retrouver la disponibilité liée
    # par (id_conseiller, date_jour, heure_debut).
    cur.execute(
        """
        SELECT
            rv.*,
            rv.date_rdv::date AS date_jour,
            rv.date_rdv::time AS heure_debut
        FROM rendez_vous rv
        ORDER BY rv.date_rdv DESC
        """
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


def lister_rendez_vous_client(id_client: int):
    """
    Liste tous les rendez-vous d'un client (anciennement id_utilisateur).
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)
    cur.execute(
        """
        SELECT
            rv.*,
            rv.date_rdv::date AS date_jour,
            rv.date_rdv::time AS heure_debut
        FROM rendez_vous rv
        WHERE rv.id_client = %s
        ORDER BY rv.date_rdv DESC
        """,
        (id_client,)
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return rows


def lister_rendez_vous_conseiller(id_conseiller: int):
    """
    Liste tous les rendez-vous d'un conseiller avec les informations du client.
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)
    
    # Récupérer les rendez-vous
    cur.execute(
        """
        SELECT
            rv.*,
            rv.date_rdv::date AS date_jour,
            rv.date_rdv::time AS heure_debut
        FROM rendez_vous rv
        WHERE rv.id_conseiller = %s
        ORDER BY rv.date_rdv DESC
        """,
        (id_conseiller,)
    )
    rows = cur.fetchall()
    
    # Pour chaque rendez-vous, récupérer les infos du client depuis le service AUTH
    for row in rows:
        try:
            response = requests.get(
                f"{SERVICE_AUTH_URL}/utilisateurs/clients/recherche/{row['id_client']}"
            )
            if response.status_code == 200:
                client = response.json()
                row['nom_client'] = f"{client.get('prenom', '')} {client.get('nom', '')}".strip()
            else:
                row['nom_client'] = 'Client inconnu'
        except:
            row['nom_client'] = 'Client inconnu'
    
    cur.close()
    conn.close()
    return rows


# =====================================================
# MISE À JOUR / SUPPRESSION DE RENDEZ-VOUS
# =====================================================

def changer_statut_rendez_vous(id_rdv: int, nouveau_statut: str):
    """
    Met à jour le statut d'un rendez-vous.
    Exemples de statut :
      - 'en_attente'
      - 'confirme'
      - 'annule'
      - 'termine'
    
    Si le statut passe à 'confirme', vérifie si un PDF existe et l'envoie par email
    au client et au conseiller.
    """
    conn = get_conn()
    cur = get_dict_cursor(conn)
    
    try:
        # Récupérer les infos du rendez-vous avant de le mettre à jour
        cur.execute("""
            SELECT rv.*, rv.date_rdv::date AS date_jour, rv.date_rdv::time AS heure_debut
            FROM rendez_vous rv
            WHERE rv.id_rdv = %s
        """, (id_rdv,))
        rdv = cur.fetchone()
        
        if not rdv:
            cur.close()
            conn.close()
            return False
        
        # Mettre à jour le statut
        cur.execute(
            """
            UPDATE rendez_vous
            SET statut = %s
            WHERE id_rdv = %s
            """,
            (nouveau_statut, id_rdv)
        )
        conn.commit()
        mod = cur.rowcount
        
        # Si le statut devient 'confirme', créer la réunion Zoom et envoyer les emails
        if nouveau_statut == 'confirme' and mod > 0:
            print(f"📧 Rendez-vous {id_rdv} confirmé, création réunion Zoom et envoi emails...")
            
            # Récupérer les infos du client
            try:
                url_client = f"{SERVICE_AUTH_URL}/utilisateurs/clients/recherche/{rdv['id_client']}"
                print(f"🔗 URL Client: {url_client}")
                response_client = requests.get(url_client)
                print(f"📥 Statut réponse client: {response_client.status_code}")
                print(f"📥 Contenu brut client: {response_client.text[:200]}")
                
                if response_client.status_code == 200:
                    client_data = response_client.json()
                    print(f"📥 Type de client_data: {type(client_data)}")
                    
                    # Si c'est une liste, prendre le premier élément
                    if isinstance(client_data, list):
                        print(f"⚠️ ATTENTION: client_data est une liste de {len(client_data)} éléments")
                        if len(client_data) > 0:
                            client = client_data[0]
                        else:
                            print(f"⚠️ Liste vide pour client {rdv['id_client']}")
                            client = None
                    else:
                        client = client_data
                    
                    if client:
                        email_client = client.get('email')
                        nom_client = f"{client.get('prenom', '')} {client.get('nom', '')}".strip()
                        print(f"✅ Client trouvé: {nom_client} ({email_client})")
                    else:
                        email_client = None
                        nom_client = "Client"
                else:
                    print(f"⚠️ Client {rdv['id_client']} non trouvé (statut {response_client.status_code})")
                    email_client = None
                    nom_client = "Client"
            except Exception as e:
                print(f"❌ Erreur récupération client: {e}")
                import traceback
                traceback.print_exc()
                email_client = None
                nom_client = "Client"
            
            # Récupérer les infos du conseiller
            try:
                url_conseiller = f"{SERVICE_AUTH_URL}/utilisateurs/conseillers/recherche/{rdv['id_conseiller']}"
                print(f"🔗 URL Conseiller: {url_conseiller}")
                response_conseiller = requests.get(url_conseiller)
                print(f"📥 Statut réponse conseiller: {response_conseiller.status_code}")
                print(f"📥 Contenu brut conseiller: {response_conseiller.text[:200]}")
                
                if response_conseiller.status_code == 200:
                    conseiller_data = response_conseiller.json()
                    print(f"📥 Type de conseiller_data: {type(conseiller_data)}")
                    
                    # Si c'est une liste, prendre le premier élément
                    if isinstance(conseiller_data, list):
                        print(f"⚠️ ATTENTION: conseiller_data est une liste de {len(conseiller_data)} éléments")
                        if len(conseiller_data) > 0:
                            conseiller = conseiller_data[0]
                        else:
                            print(f"⚠️ Liste vide pour conseiller {rdv['id_conseiller']}")
                            conseiller = None
                    else:
                        conseiller = conseiller_data
                    
                    if conseiller:
                        email_conseiller = conseiller.get('email')
                        nom_conseiller = f"{conseiller.get('prenom', '')} {conseiller.get('nom', '')}".strip()
                        print(f"✅ Conseiller trouvé: {nom_conseiller} ({email_conseiller})")
                    else:
                        email_conseiller = None
                        nom_conseiller = "Conseiller"
                else:
                    print(f"⚠️ Conseiller {rdv['id_conseiller']} non trouvé (statut {response_conseiller.status_code})")
                    email_conseiller = None
                    nom_conseiller = "Conseiller"
            except Exception as e:
                print(f"❌ Erreur récupération conseiller: {e}")
                import traceback
                traceback.print_exc()
                email_conseiller = None
                nom_conseiller = "Conseiller"
            
            # Créer la réunion Zoom
            reunion_zoom_creee = False
            if email_client and email_conseiller:
                try:
                    print(f"\n🎥 Création de la réunion Zoom...")
                    zoom_url = "http://127.0.0.1:5007/zoom/creer-reunion"
                    zoom_payload = {
                        "id_rdv": id_rdv,
                        "date_rdv": rdv['date_rdv'].isoformat() if hasattr(rdv['date_rdv'], 'isoformat') else str(rdv['date_rdv']),
                        "duree": 60,
                        "nom_client": nom_client,
                        "email_client": email_client,
                        "nom_conseiller": nom_conseiller
                    }
                    print(f"📤 Payload Zoom: {zoom_payload}")
                    
                    response_zoom = requests.post(zoom_url, json=zoom_payload, timeout=10)
                    print(f"📥 Statut réponse Zoom: {response_zoom.status_code}")
                    
                    if response_zoom.status_code == 200:
                        zoom_data = response_zoom.json()
                        print(f"✅ Réunion Zoom créée: {zoom_data.get('lien_rejoindre', 'N/A')[:50]}...")
                        reunion_zoom_creee = True
                    else:
                        print(f"⚠️ Échec création Zoom: {response_zoom.text}")
                except Exception as e:
                    print(f"❌ Erreur création réunion Zoom: {e}")
                    import traceback
                    traceback.print_exc()
            
            # Vérifier si un PDF existe pour ce rendez-vous
            if email_client and email_conseiller:
                try:
                    pdf_url = f"http://127.0.0.1:5006/pdf/rdv/{id_rdv}"
                    print(f"🔗 URL PDF: {pdf_url}")
                    response_pdf = requests.get(pdf_url)
                    print(f"📥 Statut réponse PDF: {response_pdf.status_code}")
                    print(f"📥 Contenu brut PDF: {response_pdf.text[:300]}")
                    
                    if response_pdf.status_code == 200:
                        pdf_data = response_pdf.json()
                        print(f"📥 Type de pdf_data: {type(pdf_data)}")
                        
                        # Si c'est une liste, prendre le premier élément
                        if isinstance(pdf_data, list):
                            print(f"⚠️ ATTENTION: pdf_data est une liste de {len(pdf_data)} éléments")
                            if len(pdf_data) > 0:
                                pdf_info = pdf_data[0]
                                id_document = pdf_info.get('id_document')
                            else:
                                print(f"⚠️ Liste vide pour RDV {id_rdv}")
                                id_document = None
                        else:
                            id_document = pdf_data.get('id_document')
                        
                        if id_document:
                            print(f"✅ PDF trouvé (ID: {id_document}), envoi des emails...")
                            
                            # Envoyer les emails
                            response_email = requests.post(
                                f"http://127.0.0.1:5006/pdf/envoyer/{id_document}",
                                json={
                                    "email_client": email_client,
                                    "email_conseiller": email_conseiller,
                                    "nom_client": nom_client,
                                    "nom_conseiller": nom_conseiller
                                },
                                timeout=30
                            )
                            
                            if response_email.status_code == 200:
                                print(f"✅ Emails envoyés avec succès pour le RDV {id_rdv}")
                            else:
                                print(f"⚠️ Erreur envoi emails: {response_email.text}")
                        else:
                            print(f"⚠️ Aucun PDF trouvé pour le RDV {id_rdv}")
                    else:
                        print(f"⚠️ Aucun PDF pour le RDV {id_rdv} (statut {response_pdf.status_code})")
                except Exception as e:
                    print(f"❌ Erreur lors de l'envoi des emails: {e}")
                    import traceback
                    traceback.print_exc()
            else:
                print(f"⚠️ Emails manquants - Client: {email_client}, Conseiller: {email_conseiller}")
        
        cur.close()
        conn.close()
        return mod > 0
        
    except Exception as e:
        conn.rollback()
        cur.close()
        conn.close()
        print(f"❌ Erreur changement statut: {e}")
        return False


def supprimer_rendez_vous(id_rdv: int):
    """
    Supprime un rendez-vous.
    (Optionnel : on pourrait aussi réactiver la disponibilité associée
     si tu veux permettre de rebooker le créneau.)
    """
    conn = get_conn()
    cur = conn.cursor()
    cur.execute(
        "DELETE FROM rendez_vous WHERE id_rdv = %s",
        (id_rdv,)
    )
    conn.commit()
    cur.close()
    conn.close()
    return True
