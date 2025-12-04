"""
Routes pour le Service PDF
"""
from flask import Blueprint, request, jsonify, send_file
from controller import PDFController
import os
from config import Config

pdf_bp = Blueprint('pdf', __name__)
controller = PDFController()
config = Config()

@pdf_bp.route('/generer', methods=['POST'])
def generer_pdf():
    """
    Génère un PDF pour un rendez-vous
    Body: {
        "id_rdv": int,
        "formulaire": {
            "styles_preferes": ["moderne", "minimaliste"],
            "couleurs_preferees": ["blanc", "gris", "bleu"],
            "budget_min": 5000,
            "budget_max": 15000,
            "pieces_concernees": ["salon", "cuisine"],
            "description_projet": "Description détaillée...",
            "inspirations": "Liens ou descriptions...",
            "contraintes": "Contraintes particulières...",
            "priorites": "Priorités du client...",
            "client_info": {...},
            "rdv_info": {...}
        }
    }
    """
    try:
        data = request.get_json()
        print("📥 Données reçues:", data)
        
        id_rdv = data.get('id_rdv')
        formulaire = data.get('formulaire')
        
        if id_rdv is None:
            print("❌ id_rdv manquant")
            return jsonify({'erreur': 'id_rdv est requis'}), 400
            
        if not formulaire:
            print("❌ formulaire manquant")
            return jsonify({'erreur': 'formulaire est requis'}), 400
        
        # Vérifier les champs requis du formulaire
        champs_requis = ['styles_preferes', 'couleurs_preferees', 'budget_min', 'budget_max', 
                        'pieces_concernees', 'description_projet']
        champs_manquants = [champ for champ in champs_requis if not formulaire.get(champ)]
        
        if champs_manquants:
            print(f"❌ Champs manquants: {champs_manquants}")
            return jsonify({
                'erreur': f'Champs requis manquants: {", ".join(champs_manquants)}'
            }), 400
        
        print("✅ Validation réussie, génération du PDF...")
        result, status = controller.generer_pdf_rdv(id_rdv, formulaire)
        return jsonify(result), status
        
    except Exception as e:
        print(f"❌ Erreur: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'erreur': str(e)}), 500

@pdf_bp.route('/document/<int:id_document>', methods=['GET'])
def obtenir_document(id_document):
    """Récupère les informations d'un document PDF"""
    result, status = controller.obtenir_pdf(id_document)
    return jsonify(result), status

@pdf_bp.route('/rdv/<int:id_rdv>', methods=['GET'])
def lister_pdfs_rdv(id_rdv):
    """Liste tous les PDFs d'un rendez-vous"""
    result, status = controller.lister_pdfs_rdv(id_rdv)
    return jsonify(result), status

@pdf_bp.route('/pdfs/<filename>', methods=['GET'])
def telecharger_pdf(filename):
    """Télécharge un fichier PDF"""
    try:
        filepath = os.path.join(config.PDF_STORAGE_PATH, filename)
        if os.path.exists(filepath):
            return send_file(
                filepath,
                mimetype='application/pdf',
                as_attachment=False,
                download_name=filename
            )
        else:
            return jsonify({'erreur': 'Fichier non trouvé'}), 404
    except Exception as e:
        return jsonify({'erreur': str(e)}), 500

@pdf_bp.route('/health', methods=['GET'])
def health_check():
    """Vérification de santé du service"""
    return jsonify({
        'service': 'SERVICE_PDF',
        'status': 'healthy',
        'port': config.SERVICE_PORT
    }), 200

@pdf_bp.route('/envoyer/<int:id_document>', methods=['POST'])
def envoyer_pdf(id_document):
    """
    Envoie le PDF par email au client et au conseiller
    Body: {
        "email_client": "client@example.com",
        "email_conseiller": "conseiller@example.com",
        "nom_client": "Jean Dupont" (optionnel),
        "nom_conseiller": "Marie Martin" (optionnel)
    }
    """
    try:
        data = request.get_json()
        email_client = data.get('email_client')
        email_conseiller = data.get('email_conseiller')
        nom_client = data.get('nom_client', '')
        nom_conseiller = data.get('nom_conseiller', '')
        
        if not email_client or not email_conseiller:
            return jsonify({'erreur': 'Les emails du client et du conseiller sont requis'}), 400
        
        print(f"📧 Envoi du PDF {id_document} à {email_client} et {email_conseiller}")
        
        result, status = controller.envoyer_pdf_par_email(
            id_document, 
            email_client, 
            email_conseiller,
            nom_client,
            nom_conseiller
        )
        return jsonify(result), status
        
    except Exception as e:
        print(f"❌ Erreur route envoyer_pdf: {str(e)}")
        import traceback
        traceback.print_exc()
        return jsonify({'erreur': str(e)}), 500

