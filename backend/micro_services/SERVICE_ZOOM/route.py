"""
Routes pour le Service Zoom
"""
from flask import Blueprint, request, jsonify
from controller import ZoomController

zoom_bp = Blueprint('zoom', __name__)
controller = ZoomController()

@zoom_bp.route('/creer-reunion', methods=['POST'])
def creer_reunion():
    """
    Créer une réunion Zoom pour un rendez-vous
    
    Body JSON:
    {
        "id_rdv": 1,
        "date_rdv": "2025-11-25T14:00:00",
        "duree": 60,
        "nom_client": "Jean Dupont",
        "email_client": "jean@example.com",
        "nom_conseiller": "Marie Martin"
    }
    """
    try:
        data = request.get_json()
        
        # Validation
        required_fields = ['id_rdv', 'date_rdv', 'duree', 'nom_client', 'email_client', 'nom_conseiller']
        for field in required_fields:
            if field not in data:
                return jsonify({'erreur': f'Champ requis manquant: {field}'}), 400
        
        result, status = controller.creer_reunion(
            id_rdv=data['id_rdv'],
            date_rdv=data['date_rdv'],
            duree=data['duree'],
            nom_client=data['nom_client'],
            email_client=data['email_client'],
            nom_conseiller=data['nom_conseiller']
        )
        
        return jsonify(result), status
        
    except Exception as e:
        print(f"❌ Erreur route creer_reunion: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'erreur': str(e)}), 500


@zoom_bp.route('/reunion/<int:id_rdv>', methods=['GET'])
def obtenir_reunion(id_rdv):
    """
    Récupérer les informations d'une réunion Zoom par ID de rendez-vous
    """
    try:
        result, status = controller.obtenir_reunion(id_rdv)
        return jsonify(result), status
    except Exception as e:
        return jsonify({'erreur': str(e)}), 500


@zoom_bp.route('/reunion/<int:id_rdv>', methods=['DELETE'])
def supprimer_reunion(id_rdv):
    """
    Supprimer/annuler une réunion Zoom
    """
    try:
        result, status = controller.supprimer_reunion(id_rdv)
        return jsonify(result), status
    except Exception as e:
        return jsonify({'erreur': str(e)}), 500


@zoom_bp.route('/health', methods=['GET'])
def health_check():
    """Vérifier l'état du service"""
    try:
        # Tester la connexion à la BD
        conn = controller.get_db_connection()
        conn.close()
        
        return jsonify({
            'service': controller.config.SERVICE_NAME,
            'status': 'healthy',
            'port': controller.config.SERVICE_PORT,
            'zoom_configured': controller.config.ZOOM_ACCOUNT_ID != 'YOUR_ACCOUNT_ID'
        }), 200
    except Exception as e:
        return jsonify({
            'service': controller.config.SERVICE_NAME,
            'status': 'unhealthy',
            'error': str(e)
        }), 500
