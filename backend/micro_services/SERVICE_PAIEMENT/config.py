import mysql.connector

# -----------------------------
#  Configuration MySQL
# -----------------------------
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",  # Mot de passe MySQL XAMPP (vide par défaut)
    "database": "loya_design",
    "charset": "utf8mb4",
    "collation": "utf8mb4_unicode_ci"
}

# -----------------------------
#  Connexion MySQL
# -----------------------------
def get_conn():
    conn = mysql.connector.connect(**DB_CONFIG)
    conn.autocommit = False
    return conn


# ==============================
# PayPal Credentials
# ==============================
PAYPAL_CLIENT_ID = "Ab8-8wK2bpEzolpIrt6HfYVAw-x6MpJwpBTzNKD6N9NKxZ8rRLEZR3o8coiuGehq_yPdCD5cVUvjb-0s"
PAYPAL_SECRET = "EGFf_ZBmEudr_FGO01pibSdkzxDlIKq8uVq_DeqLNyExIAMusb_AbbHOaAjk6-9QoWW5rq7-WyfU_pq2"

# Sandbox URL PayPal
PAYPAL_BASE_URL = "https://api-m.sandbox.paypal.com"