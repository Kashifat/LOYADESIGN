"""
Contrôleur pour le Service Zoom
Gère la création et la gestion des réunions Zoom
"""
import psycopg2
from psycopg2.extras import RealDictCursor
import requests
import base64
import time
from datetime import datetime
from config import Config

class ZoomController:
    def __init__(self):
        self.config = Config()
        self.token = None
        self.token_expiry = 0
    
    def get_db_connection(self):
        """Établit une connexion à la base de données PostgreSQL"""
        return psycopg2.connect(
            host=self.config.POSTGRES_HOST,
            user=self.config.POSTGRES_USER,
            password=self.config.POSTGRES_PASSWORD,
            database=self.config.POSTGRES_DB,
            port=self.config.POSTGRES_PORT
        )
    
    def get_access_token(self):
        """
        Obtenir un token d'accès OAuth depuis Zoom
        Utilise Server-to-Server OAuth (pas besoin de compte utilisateur)
        """
        # Vérifier si le token existe et est encore valide
        if self.token and time.time() < self.token_expiry:
            print(f"✅ Token existant valide jusqu'à {datetime.fromtimestamp(self.token_expiry)}")
            return self.token
        
        print("🔄 Génération d'un nouveau token Zoom...")
        
        # Vérifier que les credentials sont configurés
        if (self.config.ZOOM_ACCOUNT_ID == 'YOUR_ACCOUNT_ID' or 
            self.config.ZOOM_CLIENT_ID == 'YOUR_CLIENT_ID'):
            raise Exception(
                "❌ Configuration Zoom manquante ! "
                "Veuillez configurer ZOOM_ACCOUNT_ID, ZOOM_CLIENT_ID et ZOOM_CLIENT_SECRET dans config.py"
            )
        
        # Construire l'URL avec les paramètres
        url = f"{self.config.ZOOM_OAUTH_URL}?grant_type=account_credentials&account_id={self.config.ZOOM_ACCOUNT_ID}"
        
        # Encoder les credentials en Base64
        credentials = f"{self.config.ZOOM_CLIENT_ID}:{self.config.ZOOM_CLIENT_SECRET}"
        encoded_credentials = base64.b64encode(credentials.encode()).decode()
        
        headers = {
            "Authorization": f"Basic {encoded_credentials}",
            "Content-Type": "application/x-www-form-urlencoded"
        }
        
        try:
            response = requests.post(url, headers=headers)
            response.raise_for_status()
            
            data = response.json()
            self.token = data['access_token']
            self.token_expiry = time.time() + data['expires_in'] - 60  # 60s de marge
            
            print(f"✅ Token généré avec succès, expire dans {data['expires_in']} secondes")
            return self.token
            
        except requests.exceptions.RequestException as e:
            print(f"❌ Erreur lors de la génération du token: {e}")
            if hasattr(e.response, 'text'):
                print(f"   Réponse: {e.response.text}")
            raise Exception(f"Impossible d'obtenir le token Zoom: {str(e)}")
    
    def creer_reunion(self, id_rdv, date_rdv, duree, nom_client, email_client, nom_conseiller):
        """
        Créer une réunion Zoom pour un rendez-vous
        
        Args:
            id_rdv: ID du rendez-vous
            date_rdv: Date et heure du rendez-vous (datetime ou string ISO)
            duree: Durée en minutes
            nom_client: Nom complet du client
            email_client: Email du client (pour l'invitation)
            nom_conseiller: Nom du conseiller
        
        Returns:
            dict: Informations sur la réunion créée
        """
        try:
            print(f"\n{'='*60}")
            print(f"🎥 CRÉATION RÉUNION ZOOM POUR RDV #{id_rdv}")
            print(f"{'='*60}")
            
            # Obtenir le token d'accès
            token = self.get_access_token()
            
            # Convertir la date si nécessaire
            if isinstance(date_rdv, str):
                date_rdv = datetime.fromisoformat(date_rdv.replace('Z', '+00:00'))
            
            # Préparer les données de la réunion
            topic = f"Consultation Design - {nom_client}"
            start_time = date_rdv.strftime("%Y-%m-%dT%H:%M:%S")
            
            print(f"📋 Sujet: {topic}")
            print(f"📅 Date: {start_time}")
            print(f"⏱️ Durée: {duree} minutes")
            
            # Créer la réunion via l'API Zoom
            url = f"{self.config.ZOOM_API_BASE_URL}/users/me/meetings"
            headers = {
                "Authorization": f"Bearer {token}",
                "Content-Type": "application/json"
            }
            
            payload = {
                "topic": topic,
                "type": 2,  # Réunion planifiée
                "start_time": start_time,
                "duration": duree,
                "timezone": self.config.ZOOM_DEFAULT_TIMEZONE,
                "agenda": f"Rendez-vous de consultation design avec {nom_conseiller}",
                "settings": {
                    "host_video": True,
                    "participant_video": True,
                    "join_before_host": self.config.ZOOM_JOIN_BEFORE_HOST,
                    "waiting_room": self.config.ZOOM_WAITING_ROOM,
                    "meeting_authentication": False,
                    "auto_recording": "none"
                }
            }
            
            print(f"📤 Envoi de la requête à Zoom...")
            response = requests.post(url, json=payload, headers=headers)
            response.raise_for_status()
            
            meeting = response.json()
            print(f"✅ Réunion créée avec succès!")
            print(f"   Meeting ID: {meeting['id']}")
            print(f"   Join URL: {meeting['join_url']}")
            
            # Sauvegarder dans la base de données
            conn = self.get_db_connection()
            cur = conn.cursor(cursor_factory=RealDictCursor)
            
            insert_query = """
                INSERT INTO reunions_zoom 
                (id_rdv, id_reunion_zoom, lien_rejoindre, lien_demarrer, mot_de_passe)
                VALUES (%s, %s, %s, %s, %s)
                RETURNING id_reunion
            """
            
            cur.execute(insert_query, (
                id_rdv,
                str(meeting['id']),
                meeting['join_url'],
                meeting.get('start_url', ''),
                meeting.get('password', '')
            ))
            
            id_reunion = cur.fetchone()['id_reunion']
            conn.commit()
            cur.close()
            conn.close()
            
            print(f"✅ Réunion sauvegardée en BD (ID: {id_reunion})")
            print(f"{'='*60}\n")
            
            return {
                'success': True,
                'id_reunion': id_reunion,
                'id_reunion_zoom': str(meeting['id']),
                'lien_rejoindre': meeting['join_url'],
                'lien_demarrer': meeting.get('start_url', ''),
                'mot_de_passe': meeting.get('password', ''),
                'message': 'Réunion Zoom créée avec succès'
            }, 200
            
        except requests.exceptions.RequestException as e:
            print(f"❌ Erreur API Zoom: {e}")
            if hasattr(e, 'response') and e.response is not None:
                print(f"   Réponse: {e.response.text}")
            return {'erreur': f'Erreur lors de la création de la réunion Zoom: {str(e)}'}, 500
        except Exception as e:
            print(f"❌ Erreur inattendue: {e}")
            import traceback
            traceback.print_exc()
            return {'erreur': str(e)}, 500
    
    def obtenir_reunion(self, id_rdv):
        """
        Récupérer les informations d'une réunion Zoom par ID de rendez-vous
        """
        try:
            conn = self.get_db_connection()
            cur = conn.cursor(cursor_factory=RealDictCursor)
            
            query = """
                SELECT * FROM reunions_zoom 
                WHERE id_rdv = %s
                ORDER BY date_creation DESC
                LIMIT 1
            """
            cur.execute(query, (id_rdv,))
            reunion = cur.fetchone()
            
            cur.close()
            conn.close()
            
            if reunion:
                return dict(reunion), 200
            else:
                return {'message': 'Aucune réunion trouvée pour ce rendez-vous'}, 404
                
        except Exception as e:
            print(f"❌ Erreur récupération réunion: {e}")
            return {'erreur': str(e)}, 500
    
    def supprimer_reunion(self, id_rdv):
        """
        Supprimer une réunion Zoom (annuler sur Zoom + supprimer en BD)
        """
        try:
            # Récupérer les infos de la réunion
            reunion, status = self.obtenir_reunion(id_rdv)
            if status != 200:
                return reunion, status
            
            # Annuler la réunion sur Zoom
            token = self.get_access_token()
            url = f"{self.config.ZOOM_API_BASE_URL}/meetings/{reunion['id_reunion_zoom']}"
            headers = {"Authorization": f"Bearer {token}"}
            
            response = requests.delete(url, headers=headers)
            # Zoom retourne 204 si succès, on ne vérifie pas raise_for_status
            
            # Supprimer de la BD
            conn = self.get_db_connection()
            cur = conn.cursor()
            cur.execute("DELETE FROM reunions_zoom WHERE id_rdv = %s", (id_rdv,))
            conn.commit()
            cur.close()
            conn.close()
            
            print(f"✅ Réunion Zoom supprimée pour RDV #{id_rdv}")
            return {'success': True, 'message': 'Réunion supprimée'}, 200
            
        except Exception as e:
            print(f"❌ Erreur suppression réunion: {e}")
            return {'erreur': str(e)}, 500
