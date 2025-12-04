"""Contrôleur IA - Gestion des actions et intentions"""
import requests
import re
from datetime import datetime
from typing import Dict, Any, Optional, List, Tuple
import difflib
from datetime import timedelta

# URLs des services backend
SERVICE_RDV_URL = "http://127.0.0.1:5004"
SERVICE_CATALOGUE_URL = "http://127.0.0.1:5002"
SERVICE_COMMANDES_URL = "http://127.0.0.1:5003"


def preprocess_question(q: str) -> str:
    """Nettoie la question avant traitement."""
    return q.strip()


# ============================================
# DÉTECTION D'INTENTION
# ============================================

class Intent:
    """Intentions possibles détectées dans les messages utilisateur."""
    GREETING = "greeting"
    PRENDRE_RDV = "prendre_rdv"  # Nouveau : flux conversationnel avec UI
    BOOK_RDV = "book_rdv"  # Ancien système (conservé pour compatibilité)
    LIST_RDV = "list_rdv"
    CANCEL_RDV = "cancel_rdv"
    LIST_PRODUCTS = "list_products"
    SEARCH_PRODUCTS = "search_products"
    LIST_ORDERS = "list_orders"
    INFO_ONLY = "info_only"  # Pas d'action, juste réponse RAG


def detect_intent(message: str) -> str:
    """Détecte l'intention de l'utilisateur dans son message.
    
    Args:
        message: Message de l'utilisateur
        
    Returns:
        Intent détecté (chaîne)
    """
    message_lower = message.lower().strip()

    # Salutations simples → GREETING (si très court ou sans autre mot-clé)
    greeting_keywords = ["bonjour", "salut", "bonsoir", "hello", "coucou", "hey", "salutation"]
    conversational_greetings_patterns = [
        r"^comment (ça )?va\??$",
        r"^ça va\??$",
        r"^tu vas bien\??$",
        r"^comment vas[- ]?tu\??$",
        r"^comment tu vas\??$",
        r"^tu vas comment\??$",
        r"^comment allez[- ]?vous\??$",
        r"^vous allez bien\??$",
    ]
    # Salutations simples exactes ou début de phrase
    if any(message_lower == kw or message_lower.startswith(kw + " ") for kw in greeting_keywords):
        return Intent.GREETING
    # Salutations conversationnelles (regex)
    for pattern in conversational_greetings_patterns:
        if re.match(pattern, message_lower):
            return Intent.GREETING
    
    # Mots-clés pour PRENDRE un RDV (flux UI conversationnel)
    rdv_prendre_keywords = [
        "je veux prendre", "j'aimerais prendre", "aide moi à prendre", "aide moi a prendre",
        "peux-tu m'aider à prendre", "peux tu m'aider à prendre", "je voudrais prendre",
        "prendre un rendez-vous", "prendre rendez-vous", "prendre un rdv",
        "aider à prendre", "aider a prendre", "aidez moi à prendre", "aidez moi a prendre",
        "je choisis", "je préfère", "je prends"  # Pour les réponses aux boutons UI
    ]
    
    # Mots-clés pour réserver un RDV (ancien système)
    rdv_booking_keywords = [
        "réserver un rdv", "booker consultation", "réserver consultation", 
        "fixer rendez-vous", "réserver rendez vous", "planifier rdv",
        "besoin d'un rdv"
    ]
    
    # Mots-clés pour voir les RDV
    rdv_list_keywords = [
        "mes rendez-vous", "voir mes rdv", "liste rendez-vous",
        "consulter mes rdv", "quels sont mes rendez-vous",
        "mes consultations", "rendez-vous à venir"
    ]
    
    # Mots-clés pour annuler RDV
    rdv_cancel_keywords = [
        "annuler rendez-vous", "annuler rdv", "supprimer rendez-vous",
        "annulation rdv", "ne plus vouloir rdv"
    ]
    
    # Mots-clés pour voir produits
    product_keywords = [
        "voir les produits", "montrer produits", "liste produits",
        "quels meubles", "catalogue", "voir le catalogue",
        "montrer les meubles", "afficher produits"
    ]
    
    # Mots-clés pour chercher produits spécifiques
    # Verbes explicites pour déclencher la recherche produits
    search_keywords = [
        "je veux", "je veux un", "je cherche", "chercher", "rechercher", "recherche",
        "montre moi", "montrer", "montrer des"
    ]
    
    # Mots-clés pour voir commandes
    order_keywords = [
        "mes commandes", "voir commandes", "suivi commande",
        "où est ma commande", "statut commande"
    ]
    
    # Détection par priorité (PRENDRE_RDV avant BOOK_RDV)
    if any(kw in message_lower for kw in rdv_prendre_keywords):
        return Intent.PRENDRE_RDV
    
    if any(kw in message_lower for kw in rdv_booking_keywords):
        return Intent.BOOK_RDV
    
    if any(kw in message_lower for kw in rdv_cancel_keywords):
        return Intent.CANCEL_RDV
    
    if any(kw in message_lower for kw in rdv_list_keywords):
        return Intent.LIST_RDV
    
    if any(kw in message_lower for kw in order_keywords):
        return Intent.LIST_ORDERS
    
    if any(kw in message_lower for kw in product_keywords):
        return Intent.LIST_PRODUCTS
    
    # Détection recherche produits: nécessite un verbe explicite + un terme produit
    if any(kw in message_lower for kw in search_keywords):
        product_terms = [
                r"meubl", r"canap", r"table(\s*basse)?", r"fauteuil", r"produit",
                r"luminaire|lampe", r"chaise", r"tapis", r"buffet", r"bureau"
            ]
        if any(re.search(term, message_lower) for term in product_terms):
            return Intent.SEARCH_PRODUCTS
    
    return Intent.INFO_ONLY


# ============================================
# EXTRACTION DE PARAMÈTRES
# ============================================

def extract_rdv_params(message: str) -> Dict[str, Any]:
    """Extrait les paramètres d'un rendez-vous depuis le message.
    
    Returns:
        Dict avec date, heure, type_consultation si trouvés
    """
    params: Dict[str, Any] = {}
    
    # Extraction type de consultation
    if "découverte" in message.lower() or "gratuit" in message.lower():
        params["type_consultation"] = "découverte"
    elif "premium" in message.lower() or "domicile" in message.lower():
        params["type_consultation"] = "premium"
    elif "standard" in message.lower():
        params["type_consultation"] = "standard"
    
    # Extraction date (patterns simples)
    date_patterns = [
        r"(\d{1,2})/(\d{1,2})/(\d{4})",  # 15/12/2025
        r"(\d{1,2})/(\d{1,2})",  # 15/12
        r"demain", r"après-demain",
        r"lundi|mardi|mercredi|jeudi|vendredi|samedi|dimanche"
    ]
    
    for pattern in date_patterns:
        match = re.search(pattern, message.lower())
        if match:
            params["date_text"] = match.group(0)
            break
    
    # Extraction heure
    time_pattern = r"(\d{1,2})h(\d{2})?"
    time_match = re.search(time_pattern, message.lower())
    if time_match:
        params["heure"] = time_match.group(0)
    
    # Normalisation date/heure si possible
    if params.get("date_text"):
        normalized = normalize_date_fr(params["date_text"])
        if normalized:
            params["date_iso"] = normalized  # YYYY-MM-DD
    if params.get("heure"):
        h = normalize_time_fr(params["heure"])
        if h:
            params["heure_iso"] = h  # HH:MM:SS

    return params


def extract_search_query(message: str) -> str:
    """Extrait un terme de recherche générique depuis le message."""
    query = message.lower()
    for word in [
        "chercher", "rechercher", "trouver", "montrer", "voir", "afficher",
        "des", "de", "du", "d'", "d’", "un", "une", "le", "la", "les",
        "produit", "produits", "meuble", "meubles"
    ]:
        query = query.replace(word, " ")
    # Nettoyage espaces multiples
    query = re.sub(r"\s+", " ", query).strip()
    # Normalisations simples d'orthographe
    query = query.replace("canaper", "canapé").replace("canape", "canapé")
    query = query.replace("lumineres", "luminaires").replace("lumiere", "luminaire")
    query = query.replace("recher ", "recherche ")
    return query


def _parse_price_filters(message: str) -> Tuple[Optional[float], Optional[float]]:
    """Extrait des bornes de prix (min/max) à partir d'expressions courantes en FR.

    Exemples gérés:
    - "entre 100 et 300"
    - "de 200 à 500 euros"
    - "moins de 150" / "< 150"
    - "plus de 800" / "> 800"
    - "autour de 250" (~ ±20%)
    """
    text = message.lower().replace(",", ".")
    prix_min: Optional[float] = None
    prix_max: Optional[float] = None

    # entre X et Y / de X à Y
    m = re.search(r"(?:entre|de)\s*(\d+(?:\.\d+)?)\s*(?:et|à)\s*(\d+(?:\.\d+)?)", text)
    if m:
        a = float(m.group(1)); b = float(m.group(2))
        return (min(a, b), max(a, b))

    # moins de X / < X
    m = re.search(r"(?:moins\s+de|<)\s*(\d+(?:\.\d+)?)", text)
    if m:
        prix_max = float(m.group(1))
        return (None, prix_max)

    # plus de X / > X
    m = re.search(r"(?:plus\s+de|>)\s*(\d+(?:\.\d+)?)", text)
    if m:
        prix_min = float(m.group(1))
        return (prix_min, None)

    # autour de X (±20%)
    m = re.search(r"autour\s+de\s*(\d+(?:\.\d+)?)", text)
    if m:
        center = float(m.group(1))
        delta = center * 0.2
        return (max(0.0, center - delta), center + delta)

    return (None, None)


def _fetch_categories() -> List[Dict[str, Any]]:
    try:
        resp = requests.get(f"{SERVICE_CATALOGUE_URL}/catalogue/categories/all", timeout=6)
        if resp.ok:
            return resp.json()
    except Exception:
        pass
    return []


def _match_category_id(message: str, categories: List[Dict[str, Any]]) -> Optional[int]:
    """Essaie d'associer une catégorie par son nom (approximation)."""
    if not categories:
        return None
    text = message.lower()
    names = [str(c.get("nom", "")).lower() for c in categories]
    # mots clefs fréquents mappés
    aliases: Dict[str, str] = {
        "canape": "canapé", "canapes": "canapé", "canapé": "canapé",
        "table basse": "table basse", "table": "table",
        "fauteuil": "fauteuil", "luminaire": "luminaire", "lampe": "luminaire",
        "chaise": "chaise", "tapis": "tapis", "buffet": "buffet",
    }
    for alias, target in aliases.items():
        if alias in text:
            # Choisir la catégorie la plus proche du target
            match = difflib.get_close_matches(target, names, n=1, cutoff=0.6)
            if match:
                idx = names.index(match[0])
                return categories[idx].get("id_categorie") or categories[idx].get("id")

    # fallback: meilleur match global avec tout le message
    match = difflib.get_close_matches(text, names, n=1, cutoff=0.75)
    if match:
        idx = names.index(match[0])
        return categories[idx].get("id_categorie") or categories[idx].get("id")
    return None


def extract_product_filters(message: str) -> Dict[str, Any]:
    """Extrait les filtres de recherche produit depuis un message libre.

    Retourne: { query, id_categorie?, prix_min?, prix_max? }
    """
    query = extract_search_query(message)
    prix_min, prix_max = _parse_price_filters(message)
    id_categorie: Optional[int] = None

    # Déduction catégorie par nom si possible
    cats = _fetch_categories()
    if cats:
        id_categorie = _match_category_id(message, cats)

    # Canonicalisation du terme produit principal (évite d'envoyer la phrase entière)
    canonical_map = {
        "canap": "canapé",
        "luminaire": "luminaire",
        "lampe": "luminaire",
        "table basse": "table basse",
        "table": "table",
        "fauteuil": "fauteuil",
        "chaise": "chaise",
        "tapis": "tapis",
        "buffet": "buffet",
        "bureau": "bureau",
        # Ajouts courants
        "armoire": "armoire",
        "etagere": "étagère",
        "étagère": "étagère",
        "commode": "commode",
        "miroir": "miroir",
        "rideau": "rideau",
        "coffre": "coffre",
        "bibliotheque": "bibliothèque",
        "bibliothèque": "bibliothèque",
    }
    msg = message.lower()
    selected_term: Optional[str] = None
    # Cherche les clés multi-mots d'abord
    if "table basse" in msg:
        selected_term = "table basse"
    else:
        for key in [
            "canap", "luminaire", "lampe", "table", "fauteuil", "chaise", "tapis", "buffet", "bureau",
            "armoire", "etagere", "étagère", "commode", "miroir", "rideau", "coffre", "bibliotheque", "bibliothèque"
        ]:
            if key in msg:
                selected_term = canonical_map[key]
                break
    if selected_term:
        query = selected_term
    # Fallback: si aucun terme reconnu et query est vide, tenter le dernier mot significatif
    if not selected_term and (not query or len(query) < 2):
        words = [w for w in re.split(r"[^a-zA-ZÀ-ÿ0-9]+", msg) if w]
        if words:
            query = words[-1]

    filters: Dict[str, Any] = {"query": query}
    if id_categorie:
        filters["id_categorie"] = id_categorie
    if prix_min is not None:
        filters["prix_min"] = prix_min
    if prix_max is not None:
        filters["prix_max"] = prix_max
    return filters


def detect_conseiller_choice(message: str, conseillers_list: List[Dict[str, Any]]) -> Optional[Dict[str, Any]]:
    """Trouve un conseiller mentionné dans le message utilisateur.
    
    Args:
        message: Message de l'utilisateur
        conseillers_list: Liste des conseillers disponibles
        
    Returns:
        Le conseiller trouvé ou None
    """
    message_lower = message.lower()
    for conseiller in conseillers_list:
        nom = conseiller.get("nom", "").lower()
        prenom = conseiller.get("prenom", "").lower()
        nom_complet = f"{prenom} {nom}".lower()
        
        # Recherche nom, prénom ou nom complet
        if nom and nom in message_lower:
            return conseiller
        if prenom and prenom in message_lower:
            return conseiller
        if nom_complet in message_lower:
            return conseiller
    
    return None


# ============================================
# ACTIONS CONCRÈTES (API CALLS)
# ============================================

def action_list_conseillers() -> Dict[str, Any]:
    """Liste les conseillers disponibles.
    
    Returns:
        Dict avec success, data (conseillers), message
    """
    try:
        response = requests.get(
            f"{SERVICE_RDV_URL}/rdv/conseillers/rdv/all",
            timeout=8
        )
        if response.ok:
            conseillers = response.json()
            return {
                "success": True,
                "etape": "choisir_conseiller",
                "data": conseillers,
                "action_data": {"etape": "choisir_conseiller", "conseillers": conseillers},
                "message": f"Avec plaisir ! Voici nos {len(conseillers)} conseillers disponibles. Lequel préférez-vous ?"
            }
        return {"success": False, "message": "Impossible de récupérer les conseillers."}
    except Exception as e:
        return {"success": False, "message": f"Erreur technique: {str(e)}"}


def action_list_disponibilites(user_id: Optional[int] = None) -> Dict[str, Any]:
    """Liste les disponibilités des conseillers.
    
    Returns:
        Dict avec success, data (disponibilités), message
    """
    try:
        response = requests.get(
            f"{SERVICE_RDV_URL}/rdv/disponibilites/all",
            timeout=8
        )
        if response.ok:
            dispos = response.json()
            return {
                "success": True,
                "data": dispos[:10],  # Limiter à 10 créneaux
                "message": f"J'ai trouvé {len(dispos)} créneaux disponibles."
            }
        return {"success": False, "message": "Impossible de récupérer les disponibilités."}
    except Exception as e:
        return {"success": False, "message": f"Erreur technique: {str(e)}"}


def action_book_rdv(user_id: int, params: Dict[str, Any]) -> Dict[str, Any]:
    """Réserve un rendez-vous en 3 étapes: choisir conseiller, créneau, confirmer.
    
    Args:
        user_id: ID de l'utilisateur connecté
        params: Paramètres extraits incluant conseiller_id, date, heure, id_dispo
        
    Returns:
        Dict avec success, etape, data, action_data, message
    """
    try:
        # ÉTAPE 1: Aucun conseiller → Lister les conseillers
        if not params.get("conseiller_id") and not params.get("conseiller_choisi"):
            return action_list_conseillers()
        
        # ÉTAPE 2: Conseiller choisi → Lister ses disponibilités
        conseiller_id = params.get("conseiller_id") or params.get("conseiller_choisi", {}).get("id_conseiller")
        conseiller_nom = params.get("conseiller_nom") or params.get("conseiller_choisi", {}).get("nom", "le conseiller")
        
        if conseiller_id and not params.get("id_dispo"):
            # Récupérer les dispos du conseiller
            resp_dispos = requests.get(
                f"{SERVICE_RDV_URL}/rdv/disponibilites/all",
                params={"id_conseiller": conseiller_id, "seulement_actives": True},
                timeout=8
            )
            
            if resp_dispos.ok:
                dispos = resp_dispos.json()
                if not dispos:
                    return {
                        "success": False,
                        "message": f"{conseiller_nom} n'a pas de créneaux disponibles pour le moment. Voulez-vous choisir un autre conseiller ?"
                    }
                
                return {
                    "success": True,
                    "etape": "choisir_creneau",
                    "data": dispos[:10],  # Max 10 créneaux
                    "action_data": {
                        "etape": "choisir_creneau",
                        "creneaux": dispos[:10],
                        "conseiller": {"id": conseiller_id, "nom": conseiller_nom}
                    },
                    "message": f"Voici les créneaux disponibles pour {conseiller_nom}. Quelle date et heure vous conviennent ?"
                }
        
        # ÉTAPE 3: Réservation finale avec id_dispo
        id_dispo = params.get("id_dispo")
        
        # Tenter de trouver l'id_dispo si date/heure fournie
        if not id_dispo and conseiller_id and params.get("date_iso") and params.get("heure_iso"):
            resp = requests.get(
                f"{SERVICE_RDV_URL}/rdv/disponibilites/all",
                params={"id_conseiller": conseiller_id, "date_jour": params["date_iso"]},
                timeout=8
            )
            if resp.ok:
                dispos = resp.json()
                id_dispo = find_matching_dispo(dispos, params["heure_iso"])
        
        if not id_dispo:
            return {
                "success": False,
                "message": "Je n'ai pas trouvé de créneau correspondant. Pouvez-vous préciser la date et l'heure ? (ex: demain à 14h)"
            }
        
        # Réservation
        payload = {
            "id_client": user_id,
            "id_disponibilite": id_dispo,
            "canal": "en_ligne",
            "commentaire_client": "Réservé via assistant virtuel"
        }
        
        response = requests.post(
            f"{SERVICE_RDV_URL}/rdv/rendez_vous/ajouter",
            json=payload,
            timeout=12
        )
        
        if response.ok:
            rdv_data = response.json()
            return {
                "success": True,
                "etape": "confirme",
                "data": rdv_data,
                "message": f"✅ Parfait ! Votre rendez-vous avec {conseiller_nom} est confirmé. Référence: {rdv_data.get('id_rendez_vous', '')}"
            }
        
        return {
            "success": False,
            "message": "Désolée, ce créneau vient d'être pris. Voulez-vous en choisir un autre ?"
        }
        
    except Exception as e:
        return {"success": False, "message": f"Erreur: {str(e)}"}


def action_list_user_rdv(user_id: int) -> Dict[str, Any]:
    """Liste les rendez-vous de l'utilisateur.
    
    Args:
        user_id: ID de l'utilisateur connecté
        
    Returns:
        Dict avec success, data (liste RDV), message
    """
    try:
        response = requests.get(
            f"{SERVICE_RDV_URL}/rdv/rendez_vous/client/all/{user_id}",
            timeout=8
        )
        
        if response.ok:
            rdvs = response.json()
            return {
                "success": True,
                "data": rdvs,
                "message": f"Vous avez {len(rdvs)} rendez-vous."
            }
        return {"success": False, "message": "Impossible de récupérer vos rendez-vous."}
    except Exception as e:
        return {"success": False, "message": f"Erreur: {str(e)}"}


def action_list_products(category: Optional[str] = None) -> Dict[str, Any]:
    """Liste les produits du catalogue.
    
    Args:
        category: Catégorie optionnelle pour filtrer
        
    Returns:
        Dict avec success, data (produits), message
    """
    try:
        url = f"{SERVICE_CATALOGUE_URL}/catalogue/produits/all"
        response = requests.get(url, timeout=8)
        
        if response.ok:
            products = response.json()
            return {
                "success": True,
                "data": products[:20],  # Limiter à 20 produits
                "message": f"Voici {len(products)} produits disponibles."
            }
        return {"success": False, "message": "Impossible de récupérer le catalogue."}
    except Exception as e:
        return {"success": False, "message": f"Erreur: {str(e)}"}


def action_search_products(filters: Dict[str, Any]) -> Dict[str, Any]:
    """Recherche des produits via le service Catalogue avec filtres.

    filters attendus: { query(str), id_categorie?(int), prix_min?(float), prix_max?(float) }
    """
    try:
        params: Dict[str, Any] = {"nom": filters.get("query", "")}
        if filters.get("id_categorie") is not None:
            params["id_categorie"] = filters["id_categorie"]
        if filters.get("prix_min") is not None:
            params["prix_min"] = filters["prix_min"]
        if filters.get("prix_max") is not None:
            params["prix_max"] = filters["prix_max"]

        response = requests.get(
            f"{SERVICE_CATALOGUE_URL}/catalogue/recherche",
            params=params,
            timeout=8
        )

        if response.ok:
            products = response.json() or []
            total = len(products)
            return {
                "success": True,
                "data": products[:10],
                "message": (
                    f"J'ai trouvé {total} produit(s) correspondant(s)"
                    + (f" pour la catégorie #{filters['id_categorie']}" if filters.get("id_categorie") else "")
                    + (f", prix >= {filters['prix_min']}€" if filters.get("prix_min") is not None else "")
                    + (f", prix <= {filters['prix_max']}€" if filters.get("prix_max") is not None else "")
                    + "."
                ),
                "ui": {
                    "type": "products",
                    "items": products[:10],
                    "filters": {
                        "query": filters.get("query", ""),
                        "id_categorie": filters.get("id_categorie"),
                        "prix_min": filters.get("prix_min"),
                        "prix_max": filters.get("prix_max")
                    }
                }
            }
        return {"success": False, "message": "Aucun produit trouvé."}
    except Exception as e:
        return {"success": False, "message": f"Erreur: {str(e)}"}


def action_list_orders(user_id: int) -> Dict[str, Any]:
    """Liste les commandes de l'utilisateur."""
    try:
        response = requests.get(
            f"{SERVICE_COMMANDES_URL}/commandes/commandes/all/{user_id}",
            timeout=8
        )
        if response.ok:
            orders = response.json()
            return {
                "success": True,
                "data": orders,
                "message": f"Vous avez {len(orders)} commande(s)."
            }
        return {"success": False, "message": "Impossible de récupérer vos commandes."}
    except Exception as e:
        return {"success": False, "message": f"Erreur: {str(e)}"}


def action_prendre_rdv_ui(user_id: int, message: str, meta: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Flux conversationnel UI pour prendre un RDV en 5 étapes.
    
    Étapes:
    1. Choisir un conseiller (ui.type = "choose_conseiller")
    2. Choisir un créneau (ui.type = "choose_creneau")
    3. Choisir le mode (ui.type = "choose_mode")
    4. Créer le RDV (appelle SERVICE_RDV)
    5. Proposer le formulaire (ui.type = "ask_form" puis "redirect_form")
    
    Args:
        user_id: ID de l'utilisateur connecté
        message: Message de l'utilisateur
        meta: Métadonnées conversationnelles (conseiller_id, creneau_id, mode, form_response)
        
    Returns:
        Dict avec success, message, ui (type, data)
    """
    if not meta:
        meta = {}
    
    # ÉTAPE 1: Choisir un conseiller
    if not meta.get("conseiller_id"):
        try:
            resp = requests.get(f"{SERVICE_RDV_URL}/rdv/conseillers/rdv/all", timeout=8)
            if resp.ok:
                conseillers = resp.json()
                return {
                    "success": True,
                    "message": f"🎯 Avec plaisir ! Voici nos {len(conseillers)} conseillers experts. Lequel souhaitez-vous rencontrer ?",
                    "ui": {
                        "type": "choose_conseiller",
                        "conseillers": conseillers
                    }
                }
            return {"success": False, "message": "Impossible de récupérer les conseillers."}
        except Exception as e:
            return {"success": False, "message": f"Erreur technique: {str(e)}"}
    
    # ÉTAPE 2: Choisir un créneau
    if meta.get("conseiller_id") and not meta.get("creneau_id"):
        try:
            conseiller_id = meta["conseiller_id"]
            resp = requests.get(
                f"{SERVICE_RDV_URL}/rdv/disponibilites/all",
                params={"id_conseiller": conseiller_id, "seulement_actives": True},
                timeout=8
            )
            if resp.ok:
                dispos = resp.json()
                if not dispos:
                    return {
                        "success": False,
                        "message": "😕 Désolée, ce conseiller n'a aucun créneau disponible pour le moment."
                    }
                
                conseiller_nom = meta.get("conseiller_nom", "votre conseiller")
                return {
                    "success": True,
                    "message": f"📅 Parfait ! Voici les créneaux disponibles pour {conseiller_nom}. Lequel vous convient ?",
                    "ui": {
                        "type": "choose_creneau",
                        "creneaux": dispos[:15],  # Limiter à 15 créneaux
                        "conseiller": {"id": conseiller_id, "nom": conseiller_nom}
                    }
                }
            return {"success": False, "message": "Impossible de récupérer les disponibilités."}
        except Exception as e:
            return {"success": False, "message": f"Erreur: {str(e)}"}
    
    # ÉTAPE 3: Choisir le mode (en ligne ou magasin)
    if meta.get("conseiller_id") and meta.get("creneau_id") and not meta.get("mode"):
        creneau_info = meta.get("creneau_info", {})
        date_str = creneau_info.get("date", "")
        heure_str = creneau_info.get("heure", "")
        
        return {
            "success": True,
            "message": f"🎨 Excellent choix ! Rendez-vous le {date_str} à {heure_str}. Préférez-vous une consultation en ligne (visio) ou en magasin ?",
            "ui": {
                "type": "choose_mode",
                "modes": [
                    {"value": "en_ligne", "label": "💻 En ligne (visioconférence)"},
                    {"value": "en_magasin", "label": "🏪 En magasin"}
                ]
            }
        }
    
    # ÉTAPE 4: Créer le RDV
    if meta.get("conseiller_id") and meta.get("creneau_id") and meta.get("mode") and not meta.get("rdv_cree"):
        try:
            payload = {
                "id_client": user_id,
                "id_disponibilite": meta["creneau_id"],
                "canal": meta["mode"],
                "commentaire_client": f"Rendez-vous pris via l'assistant IA Loya"
            }
            
            resp = requests.post(
                f"{SERVICE_RDV_URL}/rdv/rendez_vous/ajouter",
                json=payload,
                timeout=12
            )
            
            if resp.ok:
                rdv_data = resp.json()
                rdv_id = rdv_data.get("id_rendez_vous", rdv_data.get("id"))
                
                creneau_info = meta.get("creneau_info", {})
                date_str = creneau_info.get("date", "")
                heure_str = creneau_info.get("heure", "")
                conseiller_nom = meta.get("conseiller_nom", "votre conseiller")
                mode_label = "en ligne" if meta["mode"] == "en_ligne" else "en magasin"
                
                # Marquer le RDV comme créé pour passer à l'étape suivante
                meta["rdv_cree"] = True
                meta["rdv_id"] = rdv_id
                
                return {
                    "success": True,
                    "message": f"✅ Parfait ! Votre rendez-vous avec {conseiller_nom} le {date_str} à {heure_str} ({mode_label}) est confirmé !\n\n📋 Référence: #{rdv_id}\n\n💡 Souhaitez-vous remplir un formulaire pour fournir plus d'informations à votre conseiller (budget, style préféré, photos de votre espace, etc.) ?",
                    "ui": {
                        "type": "ask_form",
                        "rdv_id": rdv_id
                    }
                }
            else:
                error_detail = resp.json().get("detail", "Erreur inconnue") if resp.headers.get("content-type") == "application/json" else "Erreur serveur"
                return {"success": False, "message": f"❌ Impossible de créer le rendez-vous: {error_detail}"}
        except Exception as e:
            return {"success": False, "message": f"Erreur: {str(e)}"}
    
    # ÉTAPE 5: Proposition de formulaire
    if meta.get("rdv_cree") and "form_response" in meta:
        if meta["form_response"] == "oui":
            return {
                "success": True,
                "message": "🎉 Excellente idée ! Je vais vous rediriger vers le formulaire de consultation. Vous pourrez y indiquer vos besoins, votre budget, télécharger des photos, etc.",
                "ui": {
                    "type": "redirect_form",
                    "url": "/client/formulaire-consultation",
                    "rdv_id": meta.get("rdv_id")
                }
            }
        else:
            return {
                "success": True,
                "message": "👍 Pas de problème ! Vous pourrez toujours remplir le formulaire plus tard depuis votre espace 'Mes Rendez-vous'. À bientôt ! 😊"
            }
    
    return {"success": False, "message": "Étape inconnue dans le processus de prise de rendez-vous."}


# ============================================
# ORCHESTRATION
# ============================================

def execute_action(intent: str, message: str, user_id: Optional[int] = None, meta: Optional[Dict[str, Any]] = None) -> Dict[str, Any]:
    """Exécute l'action correspondant à l'intention détectée.
    
    Args:
        intent: Intention détectée
        message: Message original de l'utilisateur
        user_id: ID utilisateur (requis pour actions personnalisées)
        meta: Métadonnées conversationnelles (pour flux UI)
        
    Returns:
        Résultat de l'action avec success, data, message, ui
    """
    if intent == Intent.PRENDRE_RDV:
        if not user_id:
            return {
                "success": False,
                "message": "🔒 Vous devez être connecté pour prendre un rendez-vous. Veuillez vous connecter ou créer un compte.",
                "requires_auth": True
            }
        return action_prendre_rdv_ui(user_id, message, meta)
    
    elif intent == Intent.BOOK_RDV:
        if not user_id:
            return {
                "success": False,
                "message": "Vous devez être connecté pour réserver un rendez-vous.",
                "requires_auth": True
            }
        
        params = extract_rdv_params(message)
        
        # Tenter de détecter un conseiller mentionné dans le message
        try:
            resp_conseillers = requests.get(
                f"{SERVICE_RDV_URL}/rdv/conseillers/rdv/all",
                timeout=5
            )
            if resp_conseillers.ok:
                conseillers = resp_conseillers.json()
                conseiller_choisi = detect_conseiller_choice(message, conseillers)
                if conseiller_choisi:
                    params["conseiller_id"] = conseiller_choisi.get("id_conseiller")
                    params["conseiller_nom"] = f"{conseiller_choisi.get('prenom', '')} {conseiller_choisi.get('nom', '')}".strip()
                    params["conseiller_choisi"] = conseiller_choisi
        except Exception:
            pass  # Continue sans conseiller détecté
        
        return action_book_rdv(user_id, params)
    
    elif intent == Intent.LIST_RDV:
        if not user_id:
            return {
                "success": False,
                "message": "Connectez-vous pour voir vos rendez-vous.",
                "requires_auth": True
            }
        return action_list_user_rdv(user_id)
    
    elif intent == Intent.LIST_PRODUCTS:
        return action_list_products()
    
    elif intent == Intent.SEARCH_PRODUCTS:
        filters = extract_product_filters(message)
        return action_search_products(filters)
    
    elif intent == Intent.LIST_ORDERS:
        if not user_id:
            return {
                "success": False,
                "message": "Connectez-vous pour voir vos commandes.",
                "requires_auth": True
            }
        return action_list_orders(user_id)
    
    elif intent == Intent.INFO_ONLY:
        return {"success": True, "data": None, "message": ""}
    
    return {"success": False, "message": "Action non supportée pour le moment."}


def format_action_result(action_result: Dict[str, Any], intent: str) -> str:
    """Formate le résultat d'une action en texte lisible.
    
    Args:
        action_result: Résultat de l'action
        intent: Intention d'origine
        
    Returns:
        Texte formaté pour inclusion dans la réponse
    """
    if not action_result.get("success"):
        return f"\n\n⚠️ {action_result.get('message', 'Action échouée.')}"
    
    message = f"\n\n✅ {action_result.get('message', '')}"
    data = action_result.get("data")
    
    if intent == Intent.LIST_RDV and data:
        message += "\n\nVos rendez-vous à venir :"
        for rdv in data[:5]:
            date_rdv = rdv.get('date_heure_debut', 'Date non spécifiée')
            conseiller = rdv.get('nom_conseiller', 'Conseiller')
            message += f"\n• {date_rdv} avec {conseiller}"
    
    elif intent == Intent.BOOK_RDV and data:
        etape = action_result.get("etape")
        
        # Étape 1: Liste des conseillers
        if etape == "choisir_conseiller" and isinstance(data, list):
            message += "\n\n👥 Nos conseillers :"
            for c in data[:5]:
                nom_complet = f"{c.get('prenom', '')} {c.get('nom', '')}".strip()
                specialite = c.get('specialite', 'Design intérieur')
                message += f"\n• {nom_complet} - {specialite}"
            message += "\n\nDites-moi lequel vous préférez (ex: 'Je choisis Marie')"
        
        # Étape 2: Liste des créneaux
        elif etape == "choisir_creneau" and isinstance(data, list):
            message += "\n\n📅 Créneaux disponibles :"
            for dispo in data[:5]:
                date = dispo.get('date', '')
                heure = dispo.get('heure_debut', '')
                message += f"\n• {date} à {heure}"
            message += "\n\nQuelle date et heure vous conviennent ? (ex: 'demain à 14h')"
        
        # Étape 3: Confirmation
        elif etape == "confirme":
            rdv_id = data.get('id_rendez_vous', '')
            message += f"\n\nVotre rendez-vous est confirmé ! 🎉\nNuméro de référence: {rdv_id}"
        
        # Fallback ancien format (liste dispos sans étape)
        elif isinstance(data, list):
            message += "\n\nCréneaux disponibles :"
            for dispo in data[:5]:
                date = dispo.get('date', '')
                heure = dispo.get('heure_debut', '')
                conseiller = dispo.get('nom_conseiller', 'Conseiller')
                message += f"\n• {date} à {heure} - {conseiller}"
    
    elif intent == Intent.LIST_PRODUCTS and data:
        message += "\n\nSélection de produits :"
        for prod in data[:5]:
            nom = prod.get('nom', 'Produit')
            prix = prod.get('prix', 0)
            message += f"\n• {nom} - {prix}€"
        if len(data) > 5:
            message += f"\n... et {len(data) - 5} autres produits."
    
    elif intent == Intent.SEARCH_PRODUCTS:
        if data:
            message += "\n\nProduits trouvés :"
            for prod in data[:5]:
                nom = prod.get('nom', 'Produit')
                prix = prod.get('prix', 0)
                message += f"\n• {nom} - {prix} $ CAD"
            if len(data) > 5:
                message += f"\n... et d'autres résultats disponibles dans le catalogue."
        else:
            message += "\n\nAucun produit trouvé avec ces critères. Voulez-vous élargir la recherche (autre catégorie ou budget) ?"
    
    return message


# =====================
# Helpers RDV
# =====================

def normalize_date_fr(date_text: str) -> Optional[str]:
    """Convertit une date FR texte en ISO YYYY-MM-DD (approx)."""
    date_text = date_text.strip().lower()
    today = datetime.now().date()
    jours = ["lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche"]
    if date_text == "demain":
        return str(today + timedelta(days=1))
    if date_text == "après-demain":
        return str(today + timedelta(days=2))
    if date_text in jours:
        # Prochain jour correspondant
        target = jours.index(date_text)
        delta = (target - today.weekday()) % 7
        delta = 7 if delta == 0 else delta
        return str(today + timedelta(days=delta))
    # Formats JJ/MM[/AAAA]
    m = re.match(r"(\d{1,2})/(\d{1,2})(/(\d{4}))?", date_text)
    if m:
        j = int(m.group(1)); mm = int(m.group(2));
        aaaa = int(m.group(4)) if m.group(4) else today.year
        try:
            return datetime(aaaa, mm, j).date().isoformat()
        except Exception:
            return None
    return None


def normalize_time_fr(time_text: str) -> Optional[str]:
    """Convertit une heure FR comme '14h' ou '14h30' en HH:MM:SS."""
    m = re.match(r"(\d{1,2})h(\d{2})?", time_text.strip().lower())
    if not m:
        return None
    hh = int(m.group(1)); mm = int(m.group(2) or 0)
    try:
        return f"{hh:02d}:{mm:02d}:00"
    except Exception:
        return None


def find_matching_dispo(dispos: List[Dict[str, Any]], heure_iso: str) -> Optional[int]:
    """Trouve une disponibilité dont l'heure_debut correspond (±1h)."""
    def to_minutes(h: str) -> int:
        parts = h.split(":")
        return int(parts[0]) * 60 + int(parts[1])
    target = to_minutes(heure_iso)
    candidate_id = None
    best_delta = 9999
    for d in dispos:
        heure_debut = d.get("heure_debut") or d.get("heure") or ""
        if not heure_debut:
            continue
        # Normaliser HH:MM
        if len(heure_debut) == 5:
            heure_debut_val = f"{heure_debut}:00"
        else:
            heure_debut_val = heure_debut
        delta = abs(to_minutes(heure_debut_val) - target)
        if delta < best_delta:
            best_delta = delta
            candidate_id = d.get("id_disponibilite") or d.get("id") or d.get("id_dispo")
    # Accepter si écart raisonnable (<=60 minutes)
    if best_delta <= 60:
        return candidate_id
    return None

