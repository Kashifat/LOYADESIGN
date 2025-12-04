SERVICE_NAME = "SERVICE_IA"
SERVICE_HOST = "127.0.0.1"
SERVICE_PORT = 5010

# Répertoire des données et stockage index
DATA_DIR = "data"
PERSIST_DIR = "storage"

# Configuration modèle IA
DEFAULT_MODEL_TYPE = "openai"  # 'openai' ou 'ollama'
# IMPORTANT : Si vous changez de modèle, SUPPRIMEZ le dossier `storage/` avant redémarrage.
DEFAULT_MODEL_NAME = "gpt-5-nano"  # Pour OpenAI: gpt-3.5-turbo, gpt-4, gpt-4-turbo


# Nombre de passages similaires à récupérer
DEFAULT_TOP_K = 8  # Augmenté de 5 à 8 pour plus de contexte

