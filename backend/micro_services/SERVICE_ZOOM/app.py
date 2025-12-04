"""
Application Flask pour le Service Zoom
"""
from flask import Flask
from flask_cors import CORS
from config import Config
from route import zoom_bp

app = Flask(__name__)
app.config.from_object(Config)

# Activer CORS
CORS(app)

# Enregistrer les routes
app.register_blueprint(zoom_bp, url_prefix='/zoom')

if __name__ == '__main__':
    print(f"🚀 {Config.SERVICE_NAME} démarré sur le port {Config.SERVICE_PORT}")
    print(f"📋 Routes disponibles:")
    print(f"   POST   /zoom/creer-reunion")
    print(f"   GET    /zoom/reunion/<id_rdv>")
    print(f"   DELETE /zoom/reunion/<id_rdv>")
    print(f"   GET    /zoom/health")
    print(f"\n⚠️  Configuration Zoom: {'✅ OK' if Config.ZOOM_ACCOUNT_ID != 'YOUR_ACCOUNT_ID' else '❌ À configurer'}")
    app.run(host='0.0.0.0', port=Config.SERVICE_PORT, debug=True)
