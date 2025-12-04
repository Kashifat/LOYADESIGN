"""
Configuration pour le Service PDF
"""
import os

class Config:
    # Configuration Flask
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-pdf'
    
    # Configuration MySQL
    MYSQL_HOST = os.environ.get('MYSQL_HOST', '127.0.0.1')
    MYSQL_USER = os.environ.get('MYSQL_USER', 'root')
    MYSQL_PASSWORD = os.environ.get('MYSQL_PASSWORD', '')
    MYSQL_DB = os.environ.get('MYSQL_DB', 'loya_design')
    MYSQL_PORT = int(os.environ.get('MYSQL_PORT', 3306))
    
    # Configuration du service
    SERVICE_NAME = 'SERVICE_PDF'
    SERVICE_PORT = 5006
    
    # Dossier pour stocker les PDFs générés
    PDF_STORAGE_PATH = os.path.join(os.path.dirname(__file__), 'pdfs_generes')
    
    # URL de base pour accéder aux PDFs
    PDF_BASE_URL = f'http://127.0.0.1:{SERVICE_PORT}/pdfs'
    
    # Configuration Email
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = 'loyadesigm@gmail.com'  # ← À REMPLACER par votre email Gmail
    MAIL_PASSWORD = 'lpee hczz rjjr ogyp'     # ← À REMPLACER par le mot de passe d'application Gmail
    MAIL_DEFAULT_SENDER = 'loyadesign@gmail.com'  # ← À REMPLACER par votre email
