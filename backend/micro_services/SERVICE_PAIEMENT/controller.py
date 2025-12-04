# micro_services/SERVICE_PAIEMENT/controller.py
import base64
import requests
from config import PAYPAL_CLIENT_ID, PAYPAL_SECRET, PAYPAL_BASE_URL, get_conn

# ==========================
#  PayPal – Auth
# ==========================
def obtenir_token_paypal():
    """
    Récupère un access_token PayPal via OAuth2 (client_credentials).
    """
    url = f"{PAYPAL_BASE_URL}/v1/oauth2/token"
    auth = (PAYPAL_CLIENT_ID, PAYPAL_SECRET)
    data = {"grant_type": "client_credentials"}

    response = requests.post(url, data=data, auth=auth)
    response.raise_for_status()
    return response.json()["access_token"]

# ==========================
#  PayPal – Créer un ordre
# ==========================
def creer_ordre_paypal(montant, devise="CAD"):
    token = obtenir_token_paypal()

    url = f"{PAYPAL_BASE_URL}/v2/checkout/orders"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}",
    }
    body = {
        "intent": "CAPTURE",
        "purchase_units": [
            {
                "amount": {
                    "currency_code": devise,
                    "value": f"{montant:.2f}"
                }
            }
        ],
        "application_context": {
            # URLs de retour (à adapter à ton front LoyaDesign)
            "return_url": "https://loyadesign.com/paiement/succes",
            "cancel_url": "https://loyadesign.com/paiement/annule"
        }
    }

    response = requests.post(url, json=body, headers=headers)
    response.raise_for_status()
    return response.json()

# ==========================
#  PayPal – Capturer un ordre
# ==========================
def capturer_ordre_paypal(order_id):
    token = obtenir_token_paypal()

    url = f"{PAYPAL_BASE_URL}/v2/checkout/orders/{order_id}/capture"
    headers = {
        "Content-Type": "application/json",
        "Authorization": f"Bearer {token}",
    }

    response = requests.post(url, headers=headers)
    response.raise_for_status()
    return response.json()

# ==========================
#  BD – Enregistrer paiement
# ==========================
def enregistrer_paiement(id_commande, montant, mode_paiement='PayPal', statut='en_attente',
                         transaction_id=None):
    """
    Enregistre un paiement dans la base de données.
    
    Args:
        id_commande: ID de la commande
        montant: Montant du paiement
        mode_paiement: 'PayPal' ou 'Carte'
        statut: 'en_attente', 'reussi', 'echoue'
        transaction_id: ID de transaction PayPal ou autre
    """
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    try:
        cur.execute("""
            INSERT INTO paiements (
                id_commande, montant, mode_paiement, statut, transaction_id
            ) VALUES (%s, %s, %s, %s, %s)
        """, (
            id_commande, montant, mode_paiement, statut, transaction_id
        ))
        conn.commit()
        pid = cur.lastrowid
        return pid
    except Exception as e:
        conn.rollback()
        raise e
    finally:
        cur.close()
        conn.close()


def obtenir_paiement():
    """Récupère tous les paiements"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM paiements ORDER BY date_paiement DESC")
    rows = cur.fetchall()
    conn.close()
    return rows

def obtenir_paiement_par_id(id_paiement):
    """Récupère un paiement par son ID"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM paiements WHERE id_paiement = %s", (id_paiement,))
    row = cur.fetchone()
    conn.close()
    return row

def mettre_a_jour_paiement(id_paiement, statut, transaction_id=None):
    """
    Met à jour le statut d'un paiement.
    
    Args:
        id_paiement: ID du paiement
        statut: 'en_attente', 'reussi', 'echoue'
        transaction_id: ID de transaction (optionnel)
    """
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    
    if transaction_id:
        cur.execute("""
            UPDATE paiements
            SET statut = %s, transaction_id = %s
            WHERE id_paiement = %s
        """, (statut, transaction_id, id_paiement))
    else:
        cur.execute("""
            UPDATE paiements
            SET statut = %s
            WHERE id_paiement = %s
        """, (statut, id_paiement))
    
    conn.commit()
    conn.close()
    return True

def lister_paiements_commande(id_commande):
    """Liste tous les paiements d'une commande"""
    conn = get_conn()
    cur = conn.cursor(dictionary=True)
    cur.execute("SELECT * FROM paiements WHERE id_commande = %s", (id_commande,))
    rows = cur.fetchall()
    conn.close()
    return rows

