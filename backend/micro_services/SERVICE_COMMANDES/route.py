from controller import (
    ajouter_au_panier, lister_panier_utilisateur, supprimer_du_panier, vider_panier_utilisateur,
    creer_commande, lister_commandes_utilisateur, mettre_a_jour_statut_commande, supprimer_commande,
    ajouter_detail_commande, lister_details_commande, modifier_detail_commande, supprimer_detail_commande
)

from fastapi import APIRouter, HTTPException
from datetime import datetime

router = APIRouter(prefix="", tags=["commandes"])
# =====================================================
#                 ROUTES : PANIER
# =====================================================

@router.post("/panier/ajouter")
def ajouter_item_panier(data: dict):
    try:
        pid = ajouter_au_panier(data)
        return {"message": "Produit ajouté au panier", "id_panier": pid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/panier/recherche/{id_client}")
def get_panier(id_client: int):
    try:
        items = lister_panier_utilisateur(id_client)
        return items
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/panier/supprimer/{id_item}")
def delete_item_panier(id_item: int):
    try:
        supprimer_du_panier(id_item)
        return {"message": "Produit supprimé du panier"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/panier/vider/{id_client}")
def vider_panier(id_client: int):
    try:
        vider_panier_utilisateur(id_client)
        return {"message": "Panier vidé"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =====================================================
#                 ROUTES : COMMANDES
# =====================================================

@router.post("/commandes/ajouter")
def nouvelle_commande(data: dict):
    try:
        data["date_commande"] = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
        cid = creer_commande(data)
        return {"message": "Commande créée", "id_commande": cid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/commandes/all/{id_client}")
def commandes_utilisateur(id_client: int):
    try:
        rows = lister_commandes_utilisateur(id_client)
        return rows
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.patch("/commandes/modifier/{id_commande}/statut")
def modifier_statut(id_commande: int, data: dict):
    try:
        mettre_a_jour_statut_commande(id_commande, data["statut"])
        return {"message": "Statut mis à jour"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/commandes/supprimer/{id_commande}")
def delete_commande(id_commande: int):
    try:
        supprimer_commande(id_commande)
        return {"message": "Commande supprimée"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# =====================================================
#          ROUTES : DETAILS COMMANDES
# =====================================================

@router.post("/details_commandes/ajouter")
def ajouter_details_commande_route(data: dict):
    try:
        dcid = ajouter_detail_commande(data)
        return {"message": "Détail commande ajouté", "id_detail_commande": dcid}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.get("/details_commandes/all/{id_commande}")
def get_details_commande(id_commande: int):
    try:
        rows = lister_details_commande(id_commande)
        return rows
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.put("/details_commandes/modifier/{id_item_commande}")
def modifier_details_commande_route(id_item_commande: int, data: dict):
    try:
        modifier_detail_commande(
            id_item_commande,
            data["quantite"],
            data["prix_unitaire"]
        )
        return {"message": "Détail commande modifié"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.delete("/details_commandes/supprimer/{id_item_commande}")
def supprimer_details_commande_route(id_item_commande: int):
    try:
        supprimer_detail_commande(id_item_commande)
        return {"message": "Détail commande supprimé"}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
