# backend/micro_services/GATEWAY/app.py

from flask import Flask, request, Response, jsonify
from flask_cors import CORS
import requests

from config import (
    SERVICE_AUTH_URL,
    SERVICE_CATALOGUE_URL,
    SERVICE_COMMANDES_URL,
    SERVICE_RDV_URL,
    SERVICE_PAIEMENT_URL,
    SERVICE_PDF_URL,
    SERVICE_ZOOM_URL,
    SERVICE_IA_URL,
)

app = Flask(__name__)
CORS(app)  # autorise les requêtes depuis ton front (React, etc.)

# ============================================
# Fonction utilitaire : proxy vers un service
# ============================================
def proxy_request(service_base_url: str, subpath: str = ""):
    """
    Envoie la requête actuelle (méthode, headers, params, body) vers le microservice.
    """
    # URL finale vers le microservice
    if subpath:
        url = f"{service_base_url}/{subpath}"
    else:
        url = service_base_url

    # On reconstruit la requête côté microservice
    resp = requests.request(
        method=request.method,
        url=url,
        params=request.args,
        headers={k: v for k, v in request.headers if k.lower() != "host"},
        data=request.get_data(),
        cookies=request.cookies,
    )

    # Préserve les headers essentiels (dont Content-Type, Content-Encoding)
    # et enlève uniquement ceux qui peuvent perturber Flask lors de la réponse.
    excluded_headers = [
        "content-length",
        "transfer-encoding",
        "connection",
    ]
    headers = [
        (name, value)
        for (name, value) in resp.headers.items()
        if name.lower() not in excluded_headers
    ]

    return Response(resp.content, resp.status_code, headers)


# ============================================
#  Route de santé du Gateway
# ============================================
@app.route("/")
def home():
    return jsonify({
        "service": "GATEWAY LoyaDesign",
        "status": "OK"
    })


# ============================================
#  AUTHENTIFICATION  -> /api/auth/...
# ============================================
@app.route("/api/auth/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/auth", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_auth(subpath):
    # Ajouter le préfixe /utilisateurs pour SERVICE_AUTH
    full_path = f"utilisateurs/{subpath}" if subpath else "utilisateurs"
    return proxy_request(SERVICE_AUTH_URL, full_path)


# ============================================
#  CATALOGUE  -> /api/catalogue/...
# ============================================
@app.route("/api/catalogue/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/catalogue", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_catalogue(subpath):
    # SERVICE_CATALOGUE a le préfixe /catalogue dans son app.py
    full_path = f"catalogue/{subpath}" if subpath else "catalogue"
    return proxy_request(SERVICE_CATALOGUE_URL, full_path)


# ============================================
#  COMMANDES  -> /api/commandes/...
# ============================================
@app.route("/api/commandes/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/commandes", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_commandes(subpath):
    # SERVICE_COMMANDES a le préfixe /commandes dans son app.py
    full_path = f"commandes/{subpath}" if subpath else "commandes"
    return proxy_request(SERVICE_COMMANDES_URL, full_path)


# ============================================
#  RDV  -> /api/rdv/...
# ============================================
@app.route("/api/rdv/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/rdv", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_rdv(subpath):
    # SERVICE_RDV a le préfixe /rdv dans son app.py
    full_path = f"rdv/{subpath}" if subpath else "rdv"
    return proxy_request(SERVICE_RDV_URL, full_path)


# ============================================
#  PAIEMENT  -> /api/paiement/...
# ============================================
@app.route("/api/paiement/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/paiement", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_paiement(subpath):
    # SERVICE_PAIEMENT a le préfixe /paiements dans son app
    full_path = f"paiements/{subpath}" if subpath else "paiements"
    return proxy_request(SERVICE_PAIEMENT_URL, full_path)


# ============================================
#  PDF  -> /api/pdf/...
# ============================================
@app.route("/api/pdf/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/pdf", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_pdf(subpath):
    # SERVICE_PDF a le préfixe /pdf dans son app
    full_path = f"pdf/{subpath}" if subpath else "pdf"
    return proxy_request(SERVICE_PDF_URL, full_path)


# ============================================
#  ZOOM  -> /api/zoom/...
# ============================================
@app.route("/api/zoom/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/zoom", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_zoom(subpath):
    # SERVICE_ZOOM a le préfixe /zoom dans son app
    full_path = f"zoom/{subpath}" if subpath else "zoom"
    return proxy_request(SERVICE_ZOOM_URL, full_path)


# ============================================
#  IA  -> /api/ia/...
# ============================================
@app.route("/api/ia/<path:subpath>", methods=["GET", "POST", "PUT", "PATCH", "DELETE"])
@app.route("/api/ia", defaults={"subpath": ""}, methods=["GET", "POST"])
def gateway_ia(subpath):
    # SERVICE_IA FastAPI expose directement /ia/* (chat, reindex, models)
    full_path = f"ia/{subpath}" if subpath else "ia"
    return proxy_request(SERVICE_IA_URL, full_path)


if __name__ == "__main__":
    # Le Gateway écoute sur 5000 par exemple
    app.run(debug=True, port=9000)
