import bcrypt

def hash_password(mot_de_passe: str) -> str:
    salt = bcrypt.gensalt()
    hashed = bcrypt.hashpw(mot_de_passe.encode("utf-8"), salt)
    return hashed.decode("utf-8")
