import apiClient from './apiClient';
import { PAIEMENT_API } from '../config/endpoints';
import { Paiement, OrdrePaiement } from '../types';

export const paiementService = {
  // Créer un ordre PayPal
  async creerOrdre(data: {
    id_commande: number;
    id_utilisateur?: number;
    montant: number;
    devise?: string;
  }): Promise<OrdrePaiement> {
    const response = await apiClient.post<OrdrePaiement>(
      PAIEMENT_API.paiementsCreerOrdre,
      data
    );
    return response.data;
  },

  // Capturer un ordre PayPal
  async capturerOrdre(data: {
    paypal_order_id: string;
    id_paiement: number;
    id_commande?: number;
  }): Promise<any> {
    const response = await apiClient.post(PAIEMENT_API.paiementsCapturerOrdre, data);
    return response.data;
  },

  // Liste des paiements d'un utilisateur
  async getPaiementsUtilisateur(idUtilisateur: number): Promise<Paiement[]> {
    const response = await apiClient.get<Paiement[]>(
      PAIEMENT_API.paiementsUtilisateur(idUtilisateur)
    );
    return response.data;
  },

  // Dernier paiement
  async getDernierPaiement(): Promise<Paiement> {
    const response = await apiClient.get<Paiement>(PAIEMENT_API.paiementsDernier);
    return response.data;
  },

  // Liste de tous les paiements
  async getPaiements(): Promise<Paiement[]> {
    const response = await apiClient.get<Paiement[]>(PAIEMENT_API.paiementsListe);
    return response.data;
  },
};

export default paiementService;
