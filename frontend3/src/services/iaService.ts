import apiClient from './apiClient';
import { IA_API } from '../config/endpoints';

// Types alignés avec le backend SERVICE_IA
export interface ChatMessage {
  message: string;
  user_id?: number;
  meta?: Record<string, any>;  // Métadonnées conversationnelles
  top_k?: number;
  model_type?: string;
  model_name?: string;
}

export interface SourceInfo {
  index: number;
  score?: number;
  text: string;
  document_name: string;
  page_number?: number;
}

export interface ChatResponse {
  question: string;
  answer: string;
  model_used: string;
  sources: SourceInfo[];
  intent?: string;
  action_executed?: boolean;
  requires_auth?: boolean;
  ui?: {
    type: string;  // choose_conseiller, choose_creneau, choose_mode, ask_form, redirect_form
    [key: string]: any;  // Données spécifiques à chaque type
  };
}

export interface SuggestionRequest {
  page?: string;
  user_id?: number;
}

export interface SuggestionResponse {
  suggestions: string[];
}

const iaService = {
  /**
   * Envoyer un message au chatbot IA
   */
  async sendMessage(
    message: string, 
    userId?: number,
    meta?: Record<string, any>,
    context?: { page?: string }
  ): Promise<ChatResponse> {
    try {
      const payload: ChatMessage = {
        message,
        user_id: userId,
        meta: meta,  // Transmet les métadonnées conversationnelles
        // Aligné sur backend : OpenAI gpt-3.5-turbo
        model_name: 'gpt-3.5-turbo'
      };

      const response = await apiClient.post<ChatResponse>(
        IA_API.chat,
        payload
      );
      // Certains proxys peuvent renvoyer une chaîne JSON si le Content-Type n'est pas conservé.
      const data = response.data as any;
      if (typeof data === 'string') {
        try {
          const parsed: ChatResponse = JSON.parse(data);
          return parsed;
        } catch {
          throw new Error("Erreur de communication avec l'assistant virtuel.");
        }
      }
      return data as ChatResponse;
    } catch (error: any) {
      console.error('Erreur lors de l\'envoi du message au chatbot:', error);
      const detail = error.response?.data?.detail;
      if (error.response?.status === 503) {
        throw new Error(detail || "Le service IA n'est pas disponible. Veuillez réessayer plus tard.");
      }
      if (error.response?.status === 400) {
        throw new Error(detail || "Message invalide. Veuillez entrer un message valide.");
      }
      if (detail) {
        throw new Error(detail);
      }
      throw new Error("Erreur de communication avec l'assistant virtuel.");
    }
  },

  /**
   * Obtenir des suggestions de questions selon le contexte
   */
  async getSuggestions(page?: string, userId?: number): Promise<string[]> {
    try {
      const payload: SuggestionRequest = { page, user_id: userId };
      
      const response = await apiClient.post<SuggestionResponse>(
        IA_API.suggestions,
        payload
      );
      
      return response.data.suggestions;
    } catch (error) {
      console.error('Erreur lors de la récupération des suggestions:', error);
      
      // Suggestions par défaut en cas d'erreur
      return [
        "Quels services proposez-vous ?",
        "Comment prendre rendez-vous ?",
        "Voir le catalogue de produits",
        "Quels sont vos délais de livraison ?"
      ];
    }
  },

  /**
   * Vérifier la santé du service IA
   */
  async checkHealth(): Promise<{ status: string; index_loaded: boolean }> {
    try {
      const response = await apiClient.get(IA_API.health);
      return response.data;
    } catch (error) {
      console.error('Erreur lors de la vérification du service IA:', error);
      throw error;
    }
  }
};

export default iaService;
