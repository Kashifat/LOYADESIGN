/**
 * Service API pour la gestion des PDFs
 */
import apiClient from './apiClient';
import { PDF_API } from '../config/endpoints';

export interface FormulaireConsultation {
  styles_preferes: string[];
  couleurs_preferees: string[];
  budget_min: number;
  budget_max: number;
  pieces_concernees: string[];
  description_projet: string;
  inspirations?: string;
  contraintes?: string;
  priorites?: string;
  conseiller_info?: {
    nom: string;
    prenom: string;
    specialite?: string;
  };
}

export interface ClientInfo {
  nom: string;
  prenom: string;
  email: string;
  telephone?: string;
}

export interface RendezVousInfo {
  date_rdv: string;
  heure_rdv: string;
  duree?: number;
  canal?: string;
}

export interface DocumentPDF {
  id_document: number;
  id_rdv: number;
  nom_fichier: string;
  chemin_fichier: string;
  date_generation: string;
  type_document: string;
  url: string;
}

export interface PDFGenerationResponse {
  success: boolean;
  id_document: number;
  filename: string;
  url: string;
  message: string;
}

const pdfService = {
  /**
   * Génère un PDF à partir d'un formulaire de consultation
   */
  async genererPDF(
    idRdv: number, 
    formulaire: FormulaireConsultation,
    clientInfo?: ClientInfo,
    rdvInfo?: RendezVousInfo
  ): Promise<PDFGenerationResponse> {
    const payload: any = {
      id_rdv: idRdv,
      formulaire: {
        ...formulaire,
        ...(clientInfo && { client_info: clientInfo }),
        ...(rdvInfo && { rdv_info: rdvInfo })
      }
    };
    
    const response = await apiClient.post(PDF_API.generer, payload);
    return response.data;
  },

  /**
   * Récupère les informations d'un document PDF
   */
  async getDocument(idDocument: number): Promise<DocumentPDF> {
    const response = await apiClient.get(PDF_API.document(idDocument));
    return response.data;
  },

  /**
   * Liste tous les PDFs associés à un rendez-vous
   */
  async getDocumentsRdv(idRdv: number): Promise<DocumentPDF[]> {
    const response = await apiClient.get(PDF_API.rdvDocuments(idRdv));
    return response.data;
  },

  /**
   * Ouvre un PDF dans un nouvel onglet
   */
  ouvrirPDF(filename: string): void {
    window.open(PDF_API.telecharger(filename), '_blank');
  },

  /**
   * Télécharge un PDF
   */
  telechargerPDF(filename: string, nomTelechargement?: string): void {
    const link = document.createElement('a');
    link.href = PDF_API.telecharger(filename);
    link.download = nomTelechargement || filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  },

  /**
   * Vérifie la santé du service PDF
   */
  async healthCheck(): Promise<any> {
    const response = await apiClient.get(PDF_API.health);
    return response.data;
  },

  /**
   * Envoie le PDF par email au client et au conseiller
   */
  async envoyerPDFParEmail(
    idDocument: number,
    emailClient: string,
    emailConseiller: string,
    nomClient?: string,
    nomConseiller?: string
  ): Promise<{ success: boolean; message: string }> {
    const response = await apiClient.post(PDF_API.envoyer(idDocument), {
      email_client: emailClient,
      email_conseiller: emailConseiller,
      nom_client: nomClient,
      nom_conseiller: nomConseiller
    });
    return response.data;
  }
};

export default pdfService;
