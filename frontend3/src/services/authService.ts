import apiClient from './apiClient';
import { AUTH_API } from '../config/endpoints';
import { AuthResponse, Client } from '../types';

export const authService = {
  // Connexion auto-détection
  async connexionAuto(email: string, mot_de_passe: string): Promise<AuthResponse> {
    const response = await apiClient.post<AuthResponse>(AUTH_API.connexionAuto, {
      email,
      mot_de_passe,
    });
    return response.data;
  },

  // Inscription client
  async inscriptionClient(data: Partial<Client> & { mot_de_passe: string }): Promise<any> {
    const response = await apiClient.post(AUTH_API.clientInscription, data);
    return response.data;
  },

  // Liste des clients (admin only)
  async getClients(): Promise<Client[]> {
    const response = await apiClient.get<Client[]>(AUTH_API.clientsListe);
    return response.data;
  },

  // Obtenir un client par ID
  async getClient(id: number): Promise<Client> {
    const response = await apiClient.get<Client>(AUTH_API.clientRecherche(id));
    return response.data;
  },

  // Modifier un client
  async modifierClient(id: number, data: Partial<Client>): Promise<any> {
    const response = await apiClient.put(AUTH_API.clientModifier(id), data);
    return response.data;
  },

  // Supprimer un client
  async supprimerClient(id: number): Promise<any> {
    const response = await apiClient.delete(AUTH_API.clientSupprimer(id));
    return response.data;
  },

  // Liste des conseillers
  async getConseilleurs(): Promise<any[]> {
    const response = await apiClient.get(AUTH_API.conseillersListe);
    return response.data;
  },

  // Obtenir un conseiller par ID
  async getConseiller(id: number): Promise<any> {
    const response = await apiClient.get(AUTH_API.conseillerRecherche(id));
    return response.data;
  },

  // Créer un conseiller (admin only)
  async creerConseiller(data: {
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
    specialite?: string;
    telephone?: string;
  }): Promise<any> {
    const response = await apiClient.post(AUTH_API.conseillerAjouter, data);
    return response.data;
  },

  // Modifier un conseiller (admin only)
  async modifierConseiller(id: number, data: any): Promise<any> {
    const response = await apiClient.put(AUTH_API.conseillerModifier(id), data);
    return response.data;
  },

  // Supprimer un conseiller (admin only)
  async supprimerConseiller(id: number): Promise<any> {
    const response = await apiClient.delete(AUTH_API.conseillerSupprimer(id));
    return response.data;
  },

  // Liste des admins
  async getAdmins(): Promise<any[]> {
    const response = await apiClient.get(AUTH_API.adminsListe);
    return response.data;
  },

  // Obtenir un admin par ID
  async getAdmin(id: number): Promise<any> {
    const response = await apiClient.get(AUTH_API.adminRecherche(id));
    return response.data;
  },

  // Créer un admin (admin only)
  async creerAdmin(data: {
    nom: string;
    prenom: string;
    email: string;
    mot_de_passe: string;
  }): Promise<any> {
    const response = await apiClient.post(AUTH_API.adminAjouter, data);
    return response.data;
  },

  // Modifier un admin (admin only)
  async modifierAdmin(id: number, data: any): Promise<any> {
    const response = await apiClient.put(AUTH_API.adminModifier(id), data);
    return response.data;
  },

  // Supprimer un admin (admin only)
  async supprimerAdmin(id: number): Promise<any> {
    const response = await apiClient.delete(AUTH_API.adminSupprimer(id));
    return response.data;
  },
};

export default authService;
