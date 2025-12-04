
import mysql.connector
from bcrypt import hashpw, gensalt, checkpw

# -----------------------------
#  Configuration MySQL
# -----------------------------
DB_CONFIG = {
    "host": "localhost",
    "user": "root",
    "password": "",  # Mettre votre mot de passe MySQL si nécessaire
    "database": "loya_design",
    "charset": "utf8mb4",
    "collation": "utf8mb4_unicode_ci"
}

# -----------------------------
#  Connexion MySQL
# -----------------------------
def get_conn():
    conn = mysql.connector.connect(**DB_CONFIG)
    conn.autocommit = False  # Pour gérer les transactions manuellement
    return conn


# -----------------------------
#  Hashage du mot de passe
# -----------------------------
def hash_pass(mdp: str):
    return hashpw(mdp.encode("utf-8"), gensalt()).decode("utf-8")


def verify_pass(mdp: str, hash_stocke: str):
    return checkpw(mdp.encode("utf-8"), hash_stocke.encode("utf-8"))
