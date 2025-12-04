"""
Script pour convertir automatiquement tous les controllers SQLite vers MySQL
"""
import re
from pathlib import Path

def convertir_sqlite_vers_mysql(contenu):
    """Convertit le code SQLite vers MySQL"""
    
    # 1. Remplacer ? par %s
    contenu = contenu.replace('(?, ?)', '(%s, %s)')
    contenu = contenu.replace('(?, ?, ?)', '(%s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?)', '(%s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s, %s, %s, %s)')
    contenu = contenu.replace('(?, ?, ?, ?, ?, ?, ?, ?, ?)', '(%s, %s, %s, %s, %s, %s, %s, %s, %s)')
    
    # 2. Remplacer les ? restants (dans WHERE, etc.)
    contenu = re.sub(r'= \?', r'= %s', contenu)
    contenu = re.sub(r'!= \?', r'!= %s', contenu)
    contenu = re.sub(r'< \?', r'< %s', contenu)
    contenu = re.sub(r'> \?', r'> %s', contenu)
    contenu = re.sub(r'<= \?', r'<= %s', contenu)
    contenu = re.sub(r'>= \?', r'>= %s', contenu)
    contenu = re.sub(r'LIKE \?', r'LIKE %s', contenu)
    contenu = re.sub(r'\+ \(? \?', r'+ ( %s', contenu)
    contenu = re.sub(r'\* \?\)', r'* %s)', contenu)
    
    # 3. Remplacer f"{k}=?" par f"{k}=%s"
    contenu = contenu.replace('f"{k}=?"', 'f"{k}=%s"')
    contenu = contenu.replace("f'{k}=?'", "f'{k}=%s'")
    
    # 4. Ajouter dictionary=True aux curseurs
    contenu = re.sub(
        r'cur = conn\.cursor\(\)',
        r'cur = conn.cursor(dictionary=True)',
        contenu
    )
    
    # 5. Enlever dict(r) et [dict(r) for r in rows]
    contenu = contenu.replace('[dict(r) for r in rows]', 'rows')
    contenu = contenu.replace('dict(row) if row else None', 'row')
    contenu = contenu.replace('return dict(row)', 'return row')
    
    # 6. Remplacer DATETIME('now') par NOW()
    contenu = contenu.replace("DATETIME('now')", "NOW()")
    contenu = contenu.replace('DATETIME("now")', 'NOW()')
    
    return contenu

# Fichiers à convertir
fichiers = [
    'micro_services/SERVICE_CATALOGUE/controller.py',
    'micro_services/SERVICE_COMMANDES/controller.py',
    'micro_services/SERVICE_PAIEMENT/controller.py',
]

BASE_DIR = Path(__file__).resolve().parent

for fichier_relatif in fichiers:
    fichier = BASE_DIR / fichier_relatif
    if fichier.exists():
        print(f"🔄 Conversion de {fichier.name}...")
        
        # Lire le contenu
        with open(fichier, 'r', encoding='utf-8') as f:
            contenu = f.read()
        
        # Convertir
        nouveau_contenu = convertir_sqlite_vers_mysql(contenu)
        
        # Sauvegarder
        with open(fichier, 'w', encoding='utf-8') as f:
            f.write(nouveau_contenu)
        
        print(f"   ✅ {fichier.name} converti vers MySQL")
    else:
        print(f"   ⚠️  {fichier} non trouvé")

print("\n✅ Conversion terminée !")
