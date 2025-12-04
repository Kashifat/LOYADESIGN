from flask import Blueprint, jsonify, request
import controller

bp = Blueprint("utilisateurs", __name__, url_prefix="/utilisateurs")


# =====================================================
#  ROUTE CONNEXION AUTO (DÉTECTION AUTOMATIQUE)
# =====================================================

@bp.route("/connexion", methods=["POST"])
def connexion_auto():
    """
    Connexion avec détection automatique du type d'utilisateur
    Essaie admin → conseiller → client
    """
    data = request.get_json()
    print(f"🔍 Tentative de connexion - Email: {data.get('email')}")
    
    result = controller.connexion_auto(data["email"], data["mot_de_passe"])
    
    if result:
        user_type = result["type"]
        user_data = result["user"]
        print(f"✅ Connexion réussie - Type: {user_type}")
        
        # Formater la réponse selon le type d'utilisateur
        if user_type == "admin":
            return jsonify({
                "message": "Connexion réussie",
                "type": "admin",
                "admin": user_data
            })
        elif user_type == "conseiller":
            return jsonify({
                "message": "Connexion réussie", 
                "type": "conseiller",
                "conseiller": user_data
            })
        else:  # client
            return jsonify({
                "message": "Connexion réussie",
                "type": "client", 
                "client": user_data
            })
    
    print(f"❌ Connexion échouée - Email: {data.get('email')}")
    return jsonify({"message": "Email ou mot de passe incorrect"}), 401


# =====================================================
#  ROUTES CLIENTS
# =====================================================

@bp.route("/clients/", methods=["GET"])
def liste_clients():
    return jsonify(controller.lister_clients())


@bp.route("/clients/recherche/<int:id>", methods=["GET"])
def get_client(id):
    client = controller.obtenir_client(id)
    if client:
        return jsonify(client)
    return jsonify({"message": "Client introuvable"}), 404


@bp.route("/clients/inscription", methods=["POST"])
def create_client():
    data = request.get_json()
    cid = controller.creer_client(data)
    return jsonify({"message": "Client créé", "id_client": cid})


@bp.route("/clients/connexion", methods=["POST"])
def login_client():
    data = request.get_json()
    client = controller.connexion_client(data["email"], data["mot_de_passe"])
    if client:
        return jsonify({"message": "Connexion réussie", "client": client})
    return jsonify({"message": "Email ou mot de passe incorrect"}), 401


@bp.route("/clients/recherche", methods=["GET"])
def rechercher_client():
    nom = request.args.get("nom", "")
    email = request.args.get("email", "")
    return jsonify(controller.rechercher_client(nom, email))


@bp.route("/clients/modifier/<int:id>", methods=["PUT"])
def update_client(id):
    data = request.get_json()
    controller.modifier_client(id, data)
    return jsonify({"message": "Client modifié"})


@bp.route("/clients/supprimer/<int:id>", methods=["DELETE"])
def delete_client(id):
    controller.supprimer_client(id)
    return jsonify({"message": "Client supprimé"})


# =====================================================
#  ROUTES CONSEILLERS
# =====================================================

@bp.route("/conseillers/", methods=["GET"])
def liste_conseillers():
    return jsonify(controller.lister_conseillers())


@bp.route("/conseillers/recherche/<int:id>", methods=["GET"])
def get_conseiller(id):
    conse = controller.obtenir_conseiller(id)
    if conse:
        return jsonify(conse)
    return jsonify({"message": "Conseiller introuvable"}), 404


@bp.route("/conseillers/ajouter", methods=["POST"])
def add_conseiller():
    data = request.get_json()
    cid = controller.ajouter_conseiller(data)
    return jsonify({"message": "Conseiller créé", "id_conseiller": cid})


@bp.route("/conseillers/connexion", methods=["POST"])
def login_conseiller():
    data = request.get_json()
    c = controller.connexion_conseiller(data["email"], data["mot_de_passe"])
    if c:
        return jsonify({"message": "Connexion réussie", "conseiller": c})
    return jsonify({"message": "Identifiants invalides"}), 401


@bp.route("/conseillers/recherche", methods=["GET"])
def rechercher_conseiller():
    nom = request.args.get("nom", "")
    email = request.args.get("email", "")
    return jsonify(controller.rechercher_conseiller(nom, email))


@bp.route("/conseillers/modifier/<int:id>", methods=["PUT"])
def update_conseiller(id):
    data = request.get_json()
    controller.modifier_conseiller(id, data)
    return jsonify({"message": "Conseiller modifié"})


@bp.route("/conseillers/supprimer/<int:id>", methods=["DELETE"])
def delete_conseiller(id):
    controller.supprimer_conseiller(id)
    return jsonify({"message": "Conseiller supprimé"})


# =====================================================
#  ROUTES ADMINISTRATEURS
# =====================================================

@bp.route("/admins/", methods=["GET"])
def liste_admins():
    return jsonify(controller.lister_admins())


@bp.route("/admins/ajouter", methods=["POST"])
def add_admin():
    data = request.get_json()
    aid = controller.ajouter_admin(data)
    return jsonify({"message": "Admin créé", "id_admin": aid})


@bp.route("/admins/connexion", methods=["POST"])
def login_admin():
    data = request.get_json()
    a = controller.connexion_admin(data["email"], data["mot_de_passe"])
    if a:
        return jsonify({"message": "Connexion réussie", "admin": a})
    return jsonify({"message": "Identifiants invalides"}), 401


@bp.route("/admins/modifier/<int:id>", methods=["PUT"])
def update_admin(id):
    data = request.get_json()
    controller.modifier_admin(id, data)
    return jsonify({"message": "Admin modifié"})


@bp.route("/admins/supprimer/<int:id>", methods=["DELETE"])
def delete_admin(id):
    controller.supprimer_admin(id)
    return jsonify({"message": "Admin supprimé"})


