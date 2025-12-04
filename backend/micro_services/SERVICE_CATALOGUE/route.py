from controller import (
    ajouter_categorie, lister_categories, obtenir_categorie,
    modifier_categorie, supprimer_categorie,
    ajouter_produit, lister_produits, obtenir_produit,
    modifier_produit, supprimer_produit, rechercher_produits,
    lister_produits_par_categorie,
    ajouter_favori, lister_favoris_utilisateur,
    supprimer_favori, supprimer_favori_par_utilisateur_produit
)

from fastapi import APIRouter, HTTPException
from datetime import datetime




# Router FastAPI
router = APIRouter()

# =====================================================
#                 ROUTES : CATEGORIES
# =====================================================

@router.post("/categories/ajouter")
def api_ajouter_categorie(data: dict):
    if "nom" not in data:
        raise HTTPException(400, "Le nom de la catégorie est obligatoire.")
    cid = ajouter_categorie(data)
    return {"message": "Catégorie créée.", "id_categorie": cid}


@router.get("/categories/all")
def api_lister_categories():
    return lister_categories()


@router.get("/categories/recherche/{id_categorie}")
def api_obtenir_categorie(id_categorie: int):
    cat = obtenir_categorie(id_categorie)
    if not cat:
        raise HTTPException(404, "Catégorie introuvable.")
    return cat


@router.put("/categories/modifier/{id_categorie}")
def api_modifier_categorie(id_categorie: int, data: dict):
    if not obtenir_categorie(id_categorie):
        raise HTTPException(404, "Catégorie introuvable.")
    modifier_categorie(id_categorie, data)
    return {"message": "Catégorie modifiée."}


@router.delete("/categories/supprimer/{id_categorie}")
def api_supprimer_categorie(id_categorie: int):
    if not obtenir_categorie(id_categorie):
        raise HTTPException(404, "Catégorie introuvable.")
    supprimer_categorie(id_categorie)
    return {"message": "Catégorie supprimée."}


# =====================================================
#                 ROUTES : PRODUITS
# =====================================================

@router.post("/produits/ajouter")
def api_ajouter_produit(data: dict):
    obligatoires = ["id_categorie", "nom", "prix", "stock"]
    for champ in obligatoires:
        if champ not in data:
            raise HTTPException(400, f"{champ} est obligatoire.")

    pid = ajouter_produit(data)
    return {"message": "Produit créé.", "id_produit": pid}


@router.get("/produits/all")
def api_lister_produits():
    return lister_produits()


@router.get("/produits/recherche/{id_produit}")
def api_obtenir_produit(id_produit: int):
    prod = obtenir_produit(id_produit)
    if not prod:
        raise HTTPException(404, "Produit introuvable.")
    return prod


@router.get("/produits/categorie/{id_categorie}")
def api_lister_produits_par_categorie(id_categorie: int):
    return lister_produits_par_categorie(id_categorie)


@router.put("/produits/modifier/{id_produit}")
def api_modifier_produit(id_produit: int, data: dict):
    if not obtenir_produit(id_produit):
        raise HTTPException(404, "Produit introuvable.")
    modifier_produit(id_produit, data)
    return {"message": "Produit modifié."}


@router.delete("/produits/supprimer/{id_produit}")
def api_supprimer_produit(id_produit: int):
    if not obtenir_produit(id_produit):
        raise HTTPException(404, "Produit introuvable.")
    supprimer_produit(id_produit)
    return {"message": "Produit supprimé."}


# =====================================================
#           ROUTE : RECHERCHE PRODUITS
# =====================================================

@router.get("/recherche")
def api_rechercher_produits(
    nom: str = "",
    id_categorie: int | None = None,
    prix_min: float | None = None,
    prix_max: float | None = None
):
    return rechercher_produits(nom, id_categorie, prix_min, prix_max)


# =====================================================
#                   ROUTES : FAVORIS
# =====================================================

@router.post("/favoris/ajouter")
def api_ajouter_favori(data: dict):
    obligatoires = ["id_client", "id_produit", "date_ajout"]
    for champ in obligatoires:
        if champ not in data:
            raise HTTPException(400, f"{champ} est obligatoire.")

    fid = ajouter_favori(data)
    return {"message": "Favori ajouté.", "id_favori": fid}


@router.get("/favoris/all/{id_client}")
def api_lister_favoris(id_client: int):
    return lister_favoris_utilisateur(id_client)


@router.delete("/favoris/supprimer/{id_favori}")
def api_supprimer_favori(id_favori: int):
    supprimer_favori(id_favori)
    return {"message": "Favori supprimé."}


@router.delete("/favoris/supprimer/client/{id_client}/produit/{id_produit}")
def api_supprimer_favori_utilisateur_produit(id_client: int, id_produit: int):
    supprimer_favori_par_utilisateur_produit(id_client, id_produit)
    return {"message": "Favori supprimé pour ce client et ce produit."}
