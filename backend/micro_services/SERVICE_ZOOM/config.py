"""
Configuration pour le Service Zoom
"""
import os

class Config:
    # Configuration Flask
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'dev-secret-key-zoom'
    
    # Configuration PostgreSQL
    POSTGRES_HOST = os.environ.get('POSTGRES_HOST', '127.0.0.1')
    POSTGRES_USER = os.environ.get('POSTGRES_USER', 'postgres')
    POSTGRES_PASSWORD = os.environ.get('POSTGRES_PASSWORD', '123456')
    POSTGRES_DB = os.environ.get('POSTGRES_DB', 'loya_rendezvous')
    POSTGRES_PORT = int(os.environ.get('POSTGRES_PORT', 5432))
    
    # Configuration du service
    SERVICE_NAME = 'SERVICE_ZOOM'
    SERVICE_PORT = 5007
    
    # Configuration Zoom API (Server-to-Server OAuth)
    # À remplir après avoir créé votre app Zoom sur https://marketplace.zoom.us/develop/create
    ZOOM_ACCOUNT_ID = os.environ.get('ZOOM_ACCOUNT_ID', '1XVTiRRAS360dUgxttmPlQ')
    ZOOM_CLIENT_ID = os.environ.get('ZOOM_CLIENT_ID', 'bUAwmunMR_CspKYAaqamTw')
    ZOOM_CLIENT_SECRET = os.environ.get('ZOOM_CLIENT_SECRET', 'Srk6OE6rsY2EVSSR2u5foCv4Pjk8Eysf')
    
    # URLs de l'API Zoom
    ZOOM_API_BASE_URL = 'https://api.zoom.us/v2'
    ZOOM_OAUTH_URL = 'https://zoom.us/oauth/token'
    
    # Configuration par défaut des réunions
    ZOOM_DEFAULT_TIMEZONE = 'America/Montreal'
    ZOOM_DEFAULT_DURATION = 60  # minutes
    ZOOM_WAITING_ROOM = True
    ZOOM_JOIN_BEFORE_HOST = False
