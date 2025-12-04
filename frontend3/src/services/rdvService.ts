import apiClient from './apiClient';
import { RDV_API } from '../config/endpoints';
import { Disponibilite, RendezVous, Conseiller } from '../types';

export const rdvService = {
  // ========== CONSEILLERS ==========
  async getConseillers(): Promise<Conseiller[]> {
    const response = await apiClient.get<Conseiller[]>(RDV_API.conseillersListe);
    return response.data;
  },

  async getConseiller(idConseiller: number): Promise<Conseiller> {
    const response = await apiClient.get<Conseiller>(
      RDV_API.conseillerRecherche(idConseiller)
    );
    return response.data;
  },

  // ========== DISPONIBILITÉS ==========
  async getDisponibilites(params?: {
    id_conseiller?: number;
    date_jour?: string;
    seulement_actives?: boolean;
  }): Promise<Disponibilite[]> {
    const response = await apiClient.get<Disponibilite[]>(RDV_API.disponibilitesListe, {
      params,
    });
    return response.data;
  },

  // ========== RENDEZ-VOUS ==========
  async getRendezVous(): Promise<RendezVous[]> {
    const response = await apiClient.get<RendezVous[]>(RDV_API.rendezvousListe);
    return response.data;
  },

  async getRendezVousClient(idClient: number): Promise<RendezVous[]> {
    const response = await apiClient.get<RendezVous[]>(
      RDV_API.rendezvousClient(idClient)
    );
    return response.data;
  },

  async getRendezVousConseiller(idConseiller: number): Promise<RendezVous[]> {
    const response = await apiClient.get<RendezVous[]>(
      RDV_API.rendezvousConseiller(idConseiller)
    );
    return response.data;
  },

  async creerRendezVous(data: {
    id_client: number;
    date_rdv: string;
    id_conseiller: number;
    duree: number;
    canal: 'en_ligne' | 'en_magasin';
    commentaire_client?: string;
  }): Promise<any> {
    const response = await apiClient.post(RDV_API.rendezvousAjouter, data);
    return response.data;
  },

  async modifierStatutRendezVous(idRdv: number, statut: string): Promise<any> {
    const response = await apiClient.patch(RDV_API.rendezvousModifierStatut(idRdv), {
      statut,
    });
    return response.data;
  },

  async supprimerRendezVous(idRdv: number): Promise<any> {
    const response = await apiClient.delete(RDV_API.rendezvousSupprimer(idRdv));
    return response.data;
  },
};

export default rdvService;
