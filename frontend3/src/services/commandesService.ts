import apiClient from './apiClient';
import { COMMANDES_API } from '../config/endpoints';
import { ItemPanier, Commande, DetailCommande } from '../types';

export const commandesService = {
  // ========== PANIER ==========
  async getPanier(idClient: number): Promise<ItemPanier[]> {
    const response = await apiClient.get<ItemPanier[]>(
      COMMANDES_API.panierRecherche(idClient)
    );
    return response.data;
  },

  async ajouterAuPanier(data: {
    id_client: number;
    id_produit: number;
    quantite: number;
  }): Promise<any> {
    const response = await apiClient.post(COMMANDES_API.panierAjouter, data);
    return response.data;
  },

  async supprimerDuPanier(idItem: number): Promise<any> {
    const response = await apiClient.delete(COMMANDES_API.panierSupprimer(idItem));
    return response.data;
  },

  async viderPanier(idClient: number): Promise<any> {
    const response = await apiClient.delete(COMMANDES_API.panierVider(idClient));
    return response.data;
  },

  // ========== COMMANDES ==========
  async getCommandes(idClient: number): Promise<Commande[]> {
    const response = await apiClient.get<Commande[]>(
      COMMANDES_API.commandesUtilisateur(idClient)
    );
    return response.data;
  },

  async creerCommande(data: {
    id_client: number;
    total: number;
    statut?: string;
  }): Promise<any> {
    const response = await apiClient.post(COMMANDES_API.commandesAjouter, {
      id_client: data.id_client,
      montant_total: data.total,
      statut: data.statut || 'en_attente'
    });
    return response.data;
  },

  async modifierStatutCommande(idCommande: number, statut: string): Promise<any> {
    const response = await apiClient.patch(
      COMMANDES_API.commandeModifierStatut(idCommande),
      { statut }
    );
    return response.data;
  },

  async supprimerCommande(idCommande: number): Promise<any> {
    const response = await apiClient.delete(COMMANDES_API.commandeSupprimer(idCommande));
    return response.data;
  },

  // ========== DÉTAILS COMMANDES ==========
  async getDetailsCommande(idCommande: number): Promise<DetailCommande[]> {
    const response = await apiClient.get<DetailCommande[]>(
      COMMANDES_API.detailsCommandesListe(idCommande)
    );
    return response.data;
  },

  async ajouterDetailCommande(data: {
    id_commande: number;
    id_produit: number;
    quantite: number;
    prix_unitaire: number;
  }): Promise<any> {
    const response = await apiClient.post(
      COMMANDES_API.detailsCommandesAjouter,
      data
    );
    return response.data;
  },
};

export default commandesService;
