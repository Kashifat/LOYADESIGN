# micro_services/SERVICE_PAIEMENT/app.py

from flask import Flask
from route import paiements_bp

def create_app():
    app = Flask(__name__)

    # Enregistrer le Blueprint
    app.register_blueprint(paiements_bp)

    @app.route("/")
    def home():
        return {"service": "SERVICE_PAIEMENT - LoyaDesign", "status": "OK"}

    return app


if __name__ == "__main__":
    app = create_app()
    app.run(debug=True, port=5005)
    print("Service Paiement prêt !")