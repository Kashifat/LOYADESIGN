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
