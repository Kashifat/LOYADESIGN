from config import get_conn, get_dict_cursor

conn = get_conn()
cur = get_dict_cursor(conn)

# Vérifier les disponibilités
cur.execute("SELECT COUNT(*) as total FROM disponibilites_conseiller")
total = cur.fetchone()
print(f"\n=== DISPONIBILITÉS ===")
print(f"Total: {total['total']}")

# Afficher quelques exemples
cur.execute("""
    SELECT * 
    FROM disponibilites_conseiller 
    ORDER BY date_jour DESC, heure_debut ASC 
    LIMIT 10
""")
dispos = cur.fetchall()

print("\nExemples de disponibilités:")
for d in dispos:
    print(f"  - {d}")

# Vérifier les conseillers
cur.execute("SELECT COUNT(*) as total FROM conseillers")
total_conseillers = cur.fetchone()
print(f"\n=== CONSEILLERS ===")
print(f"Total: {total_conseillers['total']}")

cur.close()
conn.close()
