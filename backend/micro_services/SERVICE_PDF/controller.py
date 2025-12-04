"""
Contrôleur pour le Service PDF
Gère la génération de PDFs pour les rendez-vous
"""
import mysql.connector
from config import Config
from reportlab.lib.pagesizes import letter, A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib.enums import TA_CENTER, TA_LEFT, TA_JUSTIFY
from reportlab.platypus import SimpleDocTemplate, Table, TableStyle, Paragraph, Spacer, Image
from reportlab.lib import colors
from datetime import datetime
import os
import requests

class PDFController:
    def __init__(self):
        self.config = Config()
        # Créer le dossier de stockage s'il n'existe pas
        if not os.path.exists(self.config.PDF_STORAGE_PATH):
            os.makedirs(self.config.PDF_STORAGE_PATH)
    
    def get_db_connection(self):
        """Établit une connexion à la base de données"""
        return mysql.connector.connect(
            host=self.config.MYSQL_HOST,
            user=self.config.MYSQL_USER,
            password=self.config.MYSQL_PASSWORD,
            database=self.config.MYSQL_DB,
            port=self.config.MYSQL_PORT
        )
    
    def generer_pdf_rdv(self, id_rdv, formulaire_data):
        """
        Génère un PDF pour un rendez-vous avec les informations du formulaire
        
        Args:
            id_rdv: ID du rendez-vous
            formulaire_data: Dictionnaire contenant les informations du formulaire
                - styles_preferes: Liste des styles préférés
                - couleurs_preferees: Liste des couleurs préférées
                - budget_min: Budget minimum
                - budget_max: Budget maximum
                - pieces_concernees: Liste des pièces concernées
                - description_projet: Description détaillée du projet
                - inspirations: Liens ou descriptions d'inspirations
                - contraintes: Contraintes particulières
                - priorites: Priorités du client
                - client_info: (optionnel) Infos du client {nom, prenom, email, telephone}
                - rdv_info: (optionnel) Infos du rdv {date_rdv, heure_rdv}
                - conseiller_info: (optionnel) Infos du conseiller {nom, prenom, specialite}
        
        Returns:
            dict: Informations sur le PDF généré
        """
        try:
            # Générer le nom du fichier PDF
            timestamp = datetime.now().strftime('%Y%m%d_%H%M%S')
            filename = f"rdv_{id_rdv}_formulaire_{timestamp}.pdf"
            filepath = os.path.join(self.config.PDF_STORAGE_PATH, filename)
            
            # Créer le PDF
            doc = SimpleDocTemplate(filepath, pagesize=A4)
            story = []
            styles = getSampleStyleSheet()
            
            # Style personnalisé pour le titre
            title_style = ParagraphStyle(
                'CustomTitle',
                parent=styles['Heading1'],
                fontSize=24,
                textColor=colors.HexColor('#667eea'),
                spaceAfter=30,
                alignment=TA_CENTER
            )
            
            # Style pour les sous-titres
            subtitle_style = ParagraphStyle(
                'CustomSubtitle',
                parent=styles['Heading2'],
                fontSize=16,
                textColor=colors.HexColor('#764ba2'),
                spaceAfter=12,
                spaceBefore=20
            )
            
            # Style pour le texte normal
            normal_style = ParagraphStyle(
                'CustomNormal',
                parent=styles['Normal'],
                fontSize=11,
                spaceAfter=10,
                alignment=TA_JUSTIFY
            )
            
            # Titre du document
            story.append(Paragraph("Formulaire de Consultation Design", title_style))
            story.append(Spacer(1, 0.3*inch))
            
            # Informations du client (si fournies)
            client_info = formulaire_data.get('client_info', {})
            rdv_info = formulaire_data.get('rdv_info', {})
            
            if client_info:
                story.append(Paragraph("📋 Informations Client", subtitle_style))
                client_data = [
                    ['Nom complet:', f"{client_info.get('prenom', '')} {client_info.get('nom', '')}"],
                    ['Email:', client_info.get('email', 'Non renseigné')],
                    ['Téléphone:', client_info.get('telephone', 'Non renseigné')],
                ]
                story.append(Spacer(1, 0.1*inch))
                
                client_table = Table(client_data, colWidths=[2*inch, 4*inch])
                client_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f5f7fa')),
                    ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#333333')),
                    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                    ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                    ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
                    ('FONTSIZE', (0, 0), (-1, -1), 10),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(client_table)
                story.append(Spacer(1, 0.3*inch))
            
            # Informations du rendez-vous (si fournies)
            if rdv_info:
                story.append(Paragraph("📅 Informations du Rendez-vous", subtitle_style))
                rdv_data = [
                    ['Date:', rdv_info.get('date_rdv', 'Non définie')],
                    ['Heure:', rdv_info.get('heure_rdv', 'Non définie')],
                ]
                
                if rdv_info.get('duree'):
                    rdv_data.append(['Durée:', f"{rdv_info.get('duree')} minutes"])
                if rdv_info.get('canal'):
                    canal = rdv_info.get('canal', '')
                    canal_text = 'En ligne' if canal == 'en_ligne' else 'En magasin'
                    rdv_data.append(['Canal:', canal_text])
                
                rdv_table = Table(rdv_data, colWidths=[2*inch, 4*inch])
                rdv_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#f5f7fa')),
                    ('TEXTCOLOR', (0, 0), (0, -1), colors.HexColor('#333333')),
                    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                    ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                    ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
                    ('FONTSIZE', (0, 0), (-1, -1), 10),
                    ('GRID', (0, 0), (-1, -1), 0.5, colors.grey),
                    ('VALIGN', (0, 0), (-1, -1), 'MIDDLE'),
                    ('TOPPADDING', (0, 0), (-1, -1), 8),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 8),
                ]))
                story.append(rdv_table)
                story.append(Spacer(1, 0.3*inch))
            
            # Conseiller assigné (si fourni)
            conseiller_info = formulaire_data.get('conseiller_info', {})
            if conseiller_info and conseiller_info.get('nom'):
                story.append(Paragraph("👨‍💼 Conseiller Assigné", subtitle_style))
                
                nom_complet = f"{conseiller_info.get('prenom', '')} {conseiller_info.get('nom', '')}".strip()
                specialite = conseiller_info.get('specialite', 'Non spécifiée')
                
                conseiller_data = [
                    ['Nom du conseiller', nom_complet],
                    ['Spécialité', specialite]
                ]
                
                conseiller_table = Table(conseiller_data, colWidths=[2*inch, 4*inch])
                conseiller_table.setStyle(TableStyle([
                    ('BACKGROUND', (0, 0), (0, -1), colors.HexColor('#667eea')),
                    ('TEXTCOLOR', (0, 0), (0, -1), colors.white),
                    ('TEXTCOLOR', (1, 0), (1, -1), colors.black),
                    ('ALIGN', (0, 0), (-1, -1), 'LEFT'),
                    ('FONTNAME', (0, 0), (0, -1), 'Helvetica-Bold'),
                    ('FONTNAME', (1, 0), (1, -1), 'Helvetica'),
                    ('FONTSIZE', (0, 0), (-1, -1), 11),
                    ('TOPPADDING', (0, 0), (-1, -1), 10),
                    ('BOTTOMPADDING', (0, 0), (-1, -1), 10),
                    ('GRID', (0, 0), (-1, -1), 1, colors.grey),
                ]))
                story.append(conseiller_table)
                story.append(Spacer(1, 0.3*inch))
            
            # Préférences de style
            story.append(Paragraph("🎨 Préférences de Style", subtitle_style))
            if formulaire_data.get('styles_preferes'):
                styles_text = ", ".join(formulaire_data['styles_preferes'])
                story.append(Paragraph(f"<b>Styles préférés:</b> {styles_text}", normal_style))
            
            if formulaire_data.get('couleurs_preferees'):
                couleurs_text = ", ".join(formulaire_data['couleurs_preferees'])
                story.append(Paragraph(f"<b>Couleurs préférées:</b> {couleurs_text}", normal_style))
            
            story.append(Spacer(1, 0.2*inch))
            
            # Budget
            story.append(Paragraph("💰 Budget", subtitle_style))
            budget_min = formulaire_data.get('budget_min', 'Non spécifié')
            budget_max = formulaire_data.get('budget_max', 'Non spécifié')
            story.append(Paragraph(
                f"<b>Fourchette budgétaire:</b> {budget_min} $ - {budget_max} $", 
                normal_style
            ))
            story.append(Spacer(1, 0.2*inch))
            
            # Pièces concernées
            if formulaire_data.get('pieces_concernees'):
                story.append(Paragraph("🏠 Pièces Concernées", subtitle_style))
                pieces_text = ", ".join(formulaire_data['pieces_concernees'])
                story.append(Paragraph(pieces_text, normal_style))
                story.append(Spacer(1, 0.2*inch))
            
            # Description du projet
            if formulaire_data.get('description_projet'):
                story.append(Paragraph("📝 Description du Projet", subtitle_style))
                story.append(Paragraph(formulaire_data['description_projet'], normal_style))
                story.append(Spacer(1, 0.2*inch))
            
            # Inspirations
            if formulaire_data.get('inspirations'):
                story.append(Paragraph("💡 Inspirations", subtitle_style))
                story.append(Paragraph(formulaire_data['inspirations'], normal_style))
                story.append(Spacer(1, 0.2*inch))
            
            # Contraintes
            if formulaire_data.get('contraintes'):
                story.append(Paragraph("⚠️ Contraintes Particulières", subtitle_style))
                story.append(Paragraph(formulaire_data['contraintes'], normal_style))
                story.append(Spacer(1, 0.2*inch))
            
            # Priorités
            if formulaire_data.get('priorites'):
                story.append(Paragraph("⭐ Priorités", subtitle_style))
                story.append(Paragraph(formulaire_data['priorites'], normal_style))
            
            # Pied de page
            story.append(Spacer(1, 0.5*inch))
            footer_style = ParagraphStyle(
                'Footer',
                parent=styles['Normal'],
                fontSize=9,
                textColor=colors.grey,
                alignment=TA_CENTER
            )
            story.append(Paragraph(
                f"Document généré le {datetime.now().strftime('%d/%m/%Y à %H:%M')} - Loya Design",
                footer_style
            ))
            
            # Construire le PDF
            doc.build(story)
            
            # Enregistrer les informations dans la base de données avec les données JSON
            import json
            
            conn = self.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            
            insert_query = """
                INSERT INTO documents_pdf 
                (id_rdv, nom_fichier, chemin_fichier, date_generation, type_document, donnees_formulaire)
                VALUES (%s, %s, %s, NOW(), 'formulaire_consultation', %s)
            """
            donnees_json = json.dumps(formulaire_data, ensure_ascii=False)
            cursor.execute(insert_query, (id_rdv, filename, filepath, donnees_json))
            conn.commit()
            id_document = cursor.lastrowid
            
            cursor.close()
            conn.close()
            
            return {
                'success': True,
                'id_document': id_document,
                'filename': filename,
                'url': f"{self.config.PDF_BASE_URL}/{filename}",
                'message': 'PDF généré avec succès'
            }, 200
            
        except Exception as e:
            return {'erreur': f'Erreur lors de la génération du PDF: {str(e)}'}, 500
    
    def obtenir_pdf(self, id_document):
        """Récupère les informations d'un PDF"""
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            
            query = """
                SELECT * FROM documents_pdf 
                WHERE id_document = %s
            """
            cursor.execute(query, (id_document,))
            document = cursor.fetchone()
            
            cursor.close()
            conn.close()
            
            if document:
                document['url'] = f"{self.config.PDF_BASE_URL}/{document['nom_fichier']}"
                return document, 200
            else:
                return {'erreur': 'Document non trouvé'}, 404
                
        except Exception as e:
            return {'erreur': f'Erreur: {str(e)}'}, 500
    
    def lister_pdfs_rdv(self, id_rdv):
        """Liste tous les PDFs associés à un rendez-vous"""
        try:
            conn = self.get_db_connection()
            cursor = conn.cursor(dictionary=True)
            
            query = """
                SELECT * FROM documents_pdf 
                WHERE id_rdv = %s
                ORDER BY date_generation DESC
            """
            cursor.execute(query, (id_rdv,))
            documents = cursor.fetchall()
            
            cursor.close()
            conn.close()
            
            # Ajouter l'URL à chaque document
            for doc in documents:
                doc['url'] = f"{self.config.PDF_BASE_URL}/{doc['nom_fichier']}"
            
            return documents, 200
            
        except Exception as e:
            return {'erreur': f'Erreur: {str(e)}'}, 500
    
    def envoyer_pdf_par_email(self, id_document, email_client, email_conseiller, nom_client='', nom_conseiller=''):
        """
        Envoie le PDF par email au client et au conseiller
        
        Args:
            id_document: ID du document PDF
            email_client: Email du client
            email_conseiller: Email du conseiller
            nom_client: Nom du client (optionnel)
            nom_conseiller: Nom du conseiller (optionnel)
        """
        try:
            from flask_mail import Mail, Message
            from flask import current_app
            import os
            
            print(f"\n{'='*60}")
            print(f"🔧 DÉBUT DE L'ENVOI D'EMAIL")
            print(f"{'='*60}")
            print(f"📄 ID Document: {id_document}")
            print(f"📧 Email client: {email_client}")
            print(f"📧 Email conseiller: {email_conseiller}")
            print(f"👤 Nom client: {nom_client or 'Non fourni'}")
            print(f"👤 Nom conseiller: {nom_conseiller or 'Non fourni'}")
            
            # Vérifier la configuration email
            print(f"\n🔍 VÉRIFICATION CONFIGURATION:")
            print(f"   MAIL_SERVER: {current_app.config.get('MAIL_SERVER')}")
            print(f"   MAIL_PORT: {current_app.config.get('MAIL_PORT')}")
            print(f"   MAIL_USE_TLS: {current_app.config.get('MAIL_USE_TLS')}")
            print(f"   MAIL_USERNAME: {current_app.config.get('MAIL_USERNAME')}")
            print(f"   MAIL_PASSWORD: {'*' * len(str(current_app.config.get('MAIL_PASSWORD', '')))}")
            print(f"   MAIL_DEFAULT_SENDER: {current_app.config.get('MAIL_DEFAULT_SENDER')}")
            
            # Récupérer les infos du document
            print(f"\n📥 Récupération du document...")
            document, status = self.obtenir_pdf(id_document)
            if status != 200:
                print(f"❌ Document non trouvé: {document}")
                return {'erreur': 'Document non trouvé'}, 404
            
            print(f"✅ Document trouvé: {document['nom_fichier']}")
            filepath = document['chemin_fichier']
            
            if not os.path.exists(filepath):
                print(f"❌ Fichier PDF introuvable sur le disque: {filepath}")
                return {'erreur': 'Fichier PDF introuvable'}, 404
            
            print(f"✅ Fichier PDF existe: {filepath}")
            
            # Initialiser Flask-Mail
            print(f"\n📬 Initialisation Flask-Mail...")
            mail = Mail(current_app)
            print(f"✅ Flask-Mail initialisé")
            
            # Récupérer le lien Zoom si disponible
            lien_zoom = None
            mot_de_passe_zoom = None
            lien_demarrer_zoom = None
            try:
                # Récupérer l'ID du RDV depuis le document
                id_rdv = document.get('id_rdv')
                if id_rdv:
                    print(f"🔍 Recherche réunion Zoom pour RDV #{id_rdv}...")
                    zoom_url = f"http://127.0.0.1:5007/zoom/reunion/{id_rdv}"
                    response_zoom = requests.get(zoom_url, timeout=5)
                    
                    if response_zoom.status_code == 200:
                        zoom_data = response_zoom.json()
                        lien_zoom = zoom_data.get('lien_rejoindre')
                        mot_de_passe_zoom = zoom_data.get('mot_de_passe')
                        lien_demarrer_zoom = zoom_data.get('lien_demarrer')
                        print(f"✅ Réunion Zoom trouvée !")
                    else:
                        print(f"ℹ️ Pas de réunion Zoom pour ce RDV")
            except Exception as e:
                print(f"⚠️ Erreur récupération Zoom: {e}")
            
            # Préparer le nom du client pour le message
            salutation_client = f"Bonjour {nom_client}" if nom_client else "Bonjour"
            salutation_conseiller = f"Bonjour {nom_conseiller}" if nom_conseiller else "Bonjour"
            
            # Préparer le message pour le client avec ou sans Zoom
            zoom_message_client = ""
            if lien_zoom:
                zoom_message_client = f"""

🎥 REJOINDRE LA RÉUNION ZOOM
{'='*50}
Lien de connexion : {lien_zoom}
{f'Mot de passe : {mot_de_passe_zoom}' if mot_de_passe_zoom else ''}

Veuillez vous connecter quelques minutes avant l'heure prévue du rendez-vous.
"""
            
            # Email pour le client
            print(f"\n📝 Préparation email CLIENT...")
            msg_client = Message(
                subject='Votre formulaire de consultation - Noya Design',
                recipients=[email_client],
                body=f"""{salutation_client},

Merci d'avoir rempli le formulaire de consultation pour votre projet d'aménagement.

Vous trouverez en pièce jointe le récapitulatif détaillé de vos préférences et de votre vision.{zoom_message_client}

Notre équipe reviendra vers vous prochainement pour discuter de votre projet et vous proposer des solutions adaptées à vos besoins.

Cordialement,
L'équipe Noya Design

---
Ceci est un message automatique, merci de ne pas y répondre directement.
"""
            )
            print(f"✅ Message client préparé")
            
            # Préparer le message pour le conseiller avec ou sans Zoom
            zoom_message_conseiller = ""
            if lien_zoom:
                zoom_message_conseiller = f"""

🎥 RÉUNION ZOOM
{'='*50}
🚀 DÉMARRER la réunion (hôte) : {lien_demarrer_zoom if lien_demarrer_zoom else lien_zoom}
🔗 REJOINDRE la réunion : {lien_zoom}
{f'🔑 Mot de passe : {mot_de_passe_zoom}' if mot_de_passe_zoom else ''}

En tant qu'hôte, utilisez le lien "DÉMARRER" pour lancer la réunion.
"""
            
            # Email pour le conseiller
            print(f"\n📝 Préparation email CONSEILLER...")
            msg_conseiller = Message(
                subject='📋 Nouveau formulaire de consultation client',
                recipients=[email_conseiller],
                body=f"""{salutation_conseiller},

Un client a rempli le formulaire de consultation pour son projet.

📧 Email du client : {email_client}
{f'👤 Nom : {nom_client}' if nom_client else ''}

Vous trouverez en pièce jointe tous les détails du projet :
• Styles préférés
• Couleurs souhaitées
• Budget
• Pièces concernées
• Description détaillée du projet{zoom_message_conseiller}

Merci de prendre contact avec le client pour planifier la suite.

Cordialement,
Système Noya Design
"""
            )
            print(f"✅ Message conseiller préparé")
            
            # Lire le PDF
            print(f"\n📄 Lecture du fichier PDF...")
            with open(filepath, 'rb') as f:
                pdf_data = f.read()
            print(f"✅ PDF lu ({len(pdf_data)} octets)")
            
            # Attacher le PDF aux deux emails
            print(f"\n📎 Attachement du PDF aux emails...")
            msg_client.attach(
                document['nom_fichier'],
                'application/pdf',
                pdf_data
            )
            print(f"✅ PDF attaché au message client")
            
            msg_conseiller.attach(
                document['nom_fichier'],
                'application/pdf',
                pdf_data
            )
            print(f"✅ PDF attaché au message conseiller")
            
            # Envoyer les emails
            print(f"\n📤 ENVOI DES EMAILS...")
            try:
                print(f"   → Envoi au client {email_client}...")
                mail.send(msg_client)
                print(f"   ✅ Email envoyé au client : {email_client}")
            except Exception as e:
                print(f"   ❌ Erreur envoi email client : {str(e)}")
                print(f"   Type d'erreur: {type(e).__name__}")
                import traceback
                traceback.print_exc()
                raise
            
            try:
                print(f"   → Envoi au conseiller {email_conseiller}...")
                mail.send(msg_conseiller)
                print(f"   ✅ Email envoyé au conseiller : {email_conseiller}")
            except Exception as e:
                print(f"   ❌ Erreur envoi email conseiller : {str(e)}")
                print(f"   Type d'erreur: {type(e).__name__}")
                import traceback
                traceback.print_exc()
                raise
            
            print(f"\n{'='*60}")
            print(f"✅ ENVOI D'EMAIL TERMINÉ AVEC SUCCÈS")
            print(f"{'='*60}\n")
            
            return {
                'success': True,
                'message': f'Emails envoyés avec succès à {email_client} et {email_conseiller}'
            }, 200
            
        except Exception as e:
            print(f"\n{'='*60}")
            print(f"❌ ERREUR LORS DE L'ENVOI DES EMAILS")
            print(f"{'='*60}")
            print(f"Type d'erreur: {type(e).__name__}")
            print(f"Message: {str(e)}")
            import traceback
            traceback.print_exc()
            print(f"{'='*60}\n")
            return {'erreur': f'Erreur envoi email: {str(e)}'}, 500
