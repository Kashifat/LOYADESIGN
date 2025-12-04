import apiClient from './apiClient';
import { CATALOGUE_API } from '../config/endpoints';
import { Produit, Categorie, Favori } from '../types';

export const catalogueService = {
  // ========== CATÉGORIES ==========
  async getCategories(): Promise<Categorie[]> {
    const response = await apiClient.get<Categorie[]>(CATALOGUE_API.categoriesListe);
    return response.data;
  },

  async getCategorie(id: number): Promise<Categorie> {
    const response = await apiClient.get<Categorie>(CATALOGUE_API.categorieRecherche(id));
    return response.data;
  },

  async ajouterCategorie(data: Partial<Categorie>): Promise<any> {
    const response = await apiClient.post(CATALOGUE_API.categoriesAjouter, data);
    return response.data;
  },

  // ========== PRODUITS ==========
  async getProduits(): Promise<Produit[]> {
    const response = await apiClient.get<Produit[]>(CATALOGUE_API.produitsListe);
    return response.data;
  },

  async getProduit(id: number): Promise<Produit> {
    const response = await apiClient.get<Produit>(CATALOGUE_API.produitRecherche(id));
    return response.data;
  },

  async getProduitsParCategorie(idCategorie: number): Promise<Produit[]> {
    const response = await apiClient.get<Produit[]>(
      CATALOGUE_API.produitsParCategorie(idCategorie)
    );
    return response.data;
  },

  async rechercherProduits(params: {
    nom?: string;
    id_categorie?: number;
    prix_min?: number;
    prix_max?: number;
  }): Promise<Produit[]> {
    const response = await apiClient.get<Produit[]>(CATALOGUE_API.produitsRecherche, {
      params,
    });
    return response.data;
  },

  async ajouterProduit(data: Partial<Produit>): Promise<any> {
    const response = await apiClient.post(CATALOGUE_API.produitsAjouter, data);
    return response.data;
  },

  async modifierProduit(id: number, data: Partial<Produit>): Promise<any> {
    const response = await apiClient.put(CATALOGUE_API.produitModifier(id), data);
    return response.data;
  },

  async supprimerProduit(id: number): Promise<any> {
    const response = await apiClient.delete(CATALOGUE_API.produitSupprimer(id));
    return response.data;
  },

  // ========== FAVORIS ==========
  async getFavoris(idClient: number): Promise<Favori[]> {
    const response = await apiClient.get<Favori[]>(CATALOGUE_API.favorisListe(idClient));
    return response.data;
  },

  async ajouterFavori(data: {
    id_client: number;
    id_produit: number;
    date_ajout: string;
  }): Promise<any> {
    const response = await apiClient.post(CATALOGUE_API.favorisAjouter, data);
    return response.data;
  },

  async supprimerFavori(id: number): Promise<any> {
    const response = await apiClient.delete(CATALOGUE_API.favoriSupprimer(id));
    return response.data;
  },

  async supprimerFavoriClientProduit(idClient: number, idProduit: number): Promise<any> {
    const response = await apiClient.delete(
      CATALOGUE_API.favoriSupprimerClientProduit(idClient, idProduit)
    );
    return response.data;
  },
};

export default catalogueService;
