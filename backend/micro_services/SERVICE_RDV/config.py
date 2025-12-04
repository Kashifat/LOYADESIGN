
import psycopg2
import psycopg2.extras
from psycopg2 import sql

# ---------------------------------------------------
# CONFIG : à adapter si besoin
# ---------------------------------------------------
DB_CONFIG = {
    "host": "localhost",
    "port": 5432,
    "dbname": "loya_rendezvous",
    "user": "postgres",
    "password": "123456",   
}


# ---------------------------------------------------
# Connexion helper avec RealDictCursor
# ---------------------------------------------------
def get_conn():
    conn = psycopg2.connect(**DB_CONFIG)
    return conn

def get_dict_cursor(conn):
    """Retourne un curseur qui retourne des dictionnaires"""
    return conn.cursor(cursor_factory=psycopg2.extras.RealDictCursor)

