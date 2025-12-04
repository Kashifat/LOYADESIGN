import apiClient from './apiClient';
import { ZOOM_API } from '../config/endpoints';

export interface ReunionZoom {
  id_reunion: number;
  id_rdv: number;
  id_reunion_zoom: string;
  lien_rejoindre: string;
  lien_demarrer: string;
  mot_de_passe: string;
  date_creation: string;
}

const zoomService = {
  /**
   * Récupérer les informations de la réunion Zoom pour un rendez-vous
   */
  async getReunion(idRdv: number): Promise<ReunionZoom | null> {
    try {
      const response = await apiClient.get<ReunionZoom>(
        ZOOM_API.reunion(idRdv)
      );
      return response.data;
    } catch (error: any) {
      if (error.response?.status === 404) {
        // Pas de réunion Zoom pour ce RDV
        return null;
      }
      console.error('Erreur lors de la récupération de la réunion Zoom:', error);
      throw error;
    }
  }
};

export default zoomService;
