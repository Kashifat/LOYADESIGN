"""
Application Flask pour le Service PDF
"""
from flask import Flask
from flask_cors import CORS
from flask_mail import Mail
from config import Config
from route import pdf_bp

app = Flask(__name__)
app.config.from_object(Config)

# Activer CORS
CORS(app)

# Configuration Flask-Mail
mail = Mail(app)

# Enregistrer les routes
app.register_blueprint(pdf_bp, url_prefix='/pdf')

if __name__ == '__main__':
    print(f"🚀 {Config.SERVICE_NAME} démarré sur le port {Config.SERVICE_PORT}")
    app.run(host='0.0.0.0', port=Config.SERVICE_PORT, debug=True)
