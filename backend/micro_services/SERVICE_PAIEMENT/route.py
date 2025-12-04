
from flask import Blueprint, request, jsonify
from controller import (
    creer_ordre_paypal,
    capturer_ordre_paypal,
    enregistrer_paiement,
    obtenir_paiement,
    obtenir_paiement_par_id,
    lister_paiements_commande,
    mettre_a_jour_paiement
)

paiements_bp = Blueprint("paiements", __name__, url_prefix="/paiements")

# =====================================================
# 1. CRÉER UN ORDRE PAYPAL (ÉTAPE 1)
# =====================================================
@paiements_bp.route("/creer-ordre", methods=["POST"])
def api_creer_ordre():
    data = request.get_json() or {}

    id_commande = data.get("id_commande")
    montant = data.get("montant")
    mode_paiement = data.get("mode_paiement", "PayPal")

    if not id_commande or not montant:
        return jsonify({"erreur": "id_commande et montant sont requis"}), 400

    try:
        # 1) PayPal : création de l'ordre
        ordre = creer_ordre_paypal(montant, "CAD")
        paypal_order_id = ordre.get("id")

        # 2) Lien où rediriger l’utilisateur
        url_approbation = None
        for link in ordre.get("links", []):
            if link.get("rel") == "approve":
                url_approbation = link["href"]
                break

        # 3) Enregistrement en BD avec statut 'en_attente'
        id_paiement = enregistrer_paiement(
            id_commande=id_commande,
            montant=montant,
            mode_paiement=mode_paiement,
            statut="en_attente",
            transaction_id=paypal_order_id
        )

        return jsonify({
            "message": "Ordre PayPal créé avec succès",
            "id_paiement": id_paiement,
            "paypal_order_id": paypal_order_id,
            "url_approbation": url_approbation
        }), 201

    except Exception as e:
        import traceback
        error_details = traceback.format_exc()
        print(f"Erreur création ordre: {error_details}")
        return jsonify({"erreur": str(e), "details": str(error_details)}), 500


# =====================================================
# 2. CAPTURER UN ORDRE PAYPAL (ÉTAPE 2)
# =====================================================
@paiements_bp.route("/capturer-ordre", methods=["POST"])
def api_capturer_ordre():
    data = request.get_json() or {}

    paypal_order_id = data.get("paypal_order_id")
    id_paiement = data.get("id_paiement")

    if not paypal_order_id or not id_paiement:
        return jsonify({"erreur": "paypal_order_id et id_paiement requis"}), 400

    try:
        # 1) Capture sur PayPal
        resultat_capture = capturer_ordre_paypal(paypal_order_id)

        # Récupération ID de capture PayPal
        transaction_id = None
        try:
            purchase_units = resultat_capture.get("purchase_units", [])
            if purchase_units:
                payments = purchase_units[0].get("payments", {})
                captures = payments.get("captures", [])
                if captures:
                    transaction_id = captures[0].get("id")
        except:
            transaction_id = paypal_order_id

        # 2) Mise à jour dans la BD avec statut 'reussi'
        mettre_a_jour_paiement(
            id_paiement=id_paiement,
            statut="reussi",
            transaction_id=transaction_id
        )

        return jsonify({
            "message": "Paiement capturé avec succès",
            "transaction_id": transaction_id
        }), 200

    except Exception as e:
        # En cas d'erreur, marquer le paiement comme échoué
        try:
            mettre_a_jour_paiement(id_paiement, statut="echoue")
        except:
            pass
        return jsonify({"erreur": str(e)}), 500


# =====================================================
# 3. LISTE DES PAIEMENTS PAR COMMANDE
# =====================================================
@paiements_bp.route("/commande/<int:id_commande>", methods=["GET"])
def api_lister_paiements_commande(id_commande):
    try:
        paiements = lister_paiements_commande(id_commande)
        return jsonify(paiements), 200
    except Exception as e:
        return jsonify({"erreur": str(e)}), 500


# =====================================================
# 4. RÉCUPÉRER UN PAIEMENT PAR ID
# =====================================================
@paiements_bp.route("/<int:id_paiement>", methods=["GET"])
def api_obtenir_paiement(id_paiement):
    try:
        paiement = obtenir_paiement_par_id(id_paiement)
        if not paiement:
            return jsonify({"erreur": "Paiement non trouvé"}), 404
        return jsonify(paiement), 200
    except Exception as e:
        return jsonify({"erreur": str(e)}), 500

# =====================================================
# 5. LISTE DE TOUS LES PAIEMENTS
# =====================================================
@paiements_bp.route("/all", methods=["GET"])
def api_lister_paiements():
    try:
        paiements = obtenir_paiement()
        return jsonify(paiements), 200
    except Exception as e:
        return jsonify({"erreur": str(e)}), 500