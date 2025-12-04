from config import get_conn
from datetime import date, time, timedelta

conn = get_conn()
cur = conn.cursor()

# Générer des disponibilités pour les 14 prochains jours
date_debut = date.today()
horaires = [
    time(9, 0),
    time(10, 0),
    time(11, 0),
    time(13, 0),
    time(14, 0),
    time(15, 0),
    time(16, 0),
]

print("Ajout de disponibilités pour les 14 prochains jours...")

for i in range(14):
    date_jour = date_debut + timedelta(days=i)
    
    # Sauter les dimanches (jour 6)
    if date_jour.weekday() == 6:
        continue
    
    for heure in horaires:
        # Vérifier si la disponibilité existe déjà
        cur.execute("""
            SELECT COUNT(*) FROM disponibilites_conseiller 
            WHERE id_conseiller = 1 AND date_jour = %s AND heure_debut = %s
        """, (date_jour, heure))
        
        existe = cur.fetchone()[0]
        
        if existe == 0:
            cur.execute("""
                INSERT INTO disponibilites_conseiller (id_conseiller, date_jour, heure_debut, actif)
                VALUES (1, %s, %s, TRUE)
            """, (date_jour, heure))
            print(f"  ✓ Ajouté: {date_jour} à {heure}")
        else:
            print(f"  - Existe déjà: {date_jour} à {heure}")

conn.commit()
cur.close()
conn.close()

print("\n✅ Disponibilités ajoutées avec succès!")
