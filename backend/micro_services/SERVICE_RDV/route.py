from fastapi import APIRouter, HTTPException
from controller import (
    # Conseillers
    lister_conseillers, obtenir_conseiller,
    # Disponibilités (remplace les créneaux)
    lister_disponibilites,
    # Rendez-vous
    creer_rendez_vous_auto,
    lister_rendez_vous,
    lister_rendez_vous_client,
    lister_rendez_vous_conseiller,
    changer_statut_rendez_vous,
    supprimer_rendez_vous,
)

router = APIRouter(prefix="", tags=["rendez_vous"])


# =====================================================
# ROUTES CONSEILLERS (LECTURE SEULE)
# =====================================================

@router.get("/conseillers/rdv/all")
def get_conseillers():
    try:
        return lister_conseillers()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/conseillers/recherche/{id_conseiller}")
def get_conseiller(id_conseiller: int):
    cons = obtenir_conseiller(id_conseiller)
    if not cons:
        raise HTTPException(status_code=404, detail="Conseiller non trouvé")
    return cons


# =====================================================
# ROUTES DISPONIBILITÉS (NOUVEAU MODÈLE)
# =====================================================

@router.get("/disponibilites/all")
def get_disponibilites(
    id_conseiller: int | None = None,
    date_jour: str | None = None,
    seulement_actives: bool = True,
):
    """
    Liste les disponibilités.

    Query params optionnels :
      - id_conseiller: filtrer par conseiller
      - date_jour: 'YYYY-MM-DD'
      - seulement_actives: True par défaut (actif = TRUE)
    """
    try:
        return lister_disponibilites(
            id_conseiller=id_conseiller,
            date_jour=date_jour,
            seulement_actives=seulement_actives,
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =====================================================
# ROUTES RENDEZ-VOUS
# =====================================================

@router.post("/rendez_vous/ajouter")
def prendre_rendez_vous(data: dict):
    """
    Crée un rendez-vous à partir d'une disponibilité.

    data attendu :
    {
      "id_client": int,
      "id_disponibilite": int,
      "canal": "en_ligne" | "en_magasin" (optionnel, défaut: "en_ligne"),
      "commentaire_client": "..." (optionnel)
    }
    
    OU (nouvelle méthode simplifiée):
    {
      "id_client": int,
      "date_rdv": "YYYY-MM-DD HH:MM:SS",
      "id_conseiller": int,
      "duree": int (minutes),
      "canal": "en_ligne" | "en_magasin",
      "commentaire_client": "..." (optionnel)
    }
    """
    try:
        # Nouvelle méthode : création directe sans disponibilité
        if "date_rdv" in data and "id_conseiller" in data:
            from controller import creer_rendez_vous_direct
            id_rdv, erreur = creer_rendez_vous_direct(data)
            
            if erreur == "CRENEAU_DEJA_RESERVE":
                raise HTTPException(status_code=409, detail="Ce créneau est déjà réservé.")
            if erreur == "ERREUR_INTERNE":
                raise HTTPException(status_code=500, detail="Erreur interne lors de la création du rendez-vous.")
            
            return {
                "message": "Rendez-vous créé",
                "id_rendez_vous": id_rdv,
                "id_conseiller": data["id_conseiller"]
            }
        
        # Ancienne méthode : avec disponibilité
        id_rdv, erreur, id_conseiller = creer_rendez_vous_auto(data)

        if erreur == "DISPONIBILITE_INVALIDE":
            raise HTTPException(status_code=400, detail="Disponibilité invalide ou non active.")
        if erreur == "CRENEAU_DEJA_RESERVE":
            raise HTTPException(status_code=409, detail="Ce créneau est déjà réservé.")
        if erreur == "ERREUR_INTERNE":
            raise HTTPException(status_code=500, detail="Erreur interne lors de la création du rendez-vous.")

        return {
            "message": "Rendez-vous créé",
            "id_rendez_vous": id_rdv,
            "id_conseiller": id_conseiller
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rendez_vous/all")
def get_rendez_vous():
    """
    Liste tous les rendez-vous.
    """
    try:
        return lister_rendez_vous()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rendez_vous/client/all/{id_client}")
def get_rendez_vous_client(id_client: int):
    """
    Liste tous les rendez-vous d'un client (id_client vient de MySQL).
    """
    try:
        return lister_rendez_vous_client(id_client)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/rendez_vous/conseiller/all/{id_conseiller}")
def get_rendez_vous_conseiller(id_conseiller: int):
    """
    Liste tous les rendez-vous d'un conseiller.
    """
    try:
        return lister_rendez_vous_conseiller(id_conseiller)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/rendez_vous/update/{id_rendez_vous}/statut")
def update_statut_rdv(id_rendez_vous: int, data: dict):
    """
    Change le statut d'un rendez-vous.

    data:
    {
      "statut": "en_attente" | "confirme" | "annule" | "termine"
    }
    """
    try:
        ok = changer_statut_rendez_vous(id_rendez_vous, data["statut"])
        if not ok:
            raise HTTPException(status_code=404, detail="Rendez-vous non trouvé")
        return {"message": "Statut mis à jour"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/rendez_vous/supprimer/{id_rendez_vous}")
def delete_rdv(id_rendez_vous: int):
    """
    Supprime un rendez-vous.
    """
    try:
        supprimer_rendez_vous(id_rendez_vous)
        return {"message": "Rendez-vous supprimé"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
