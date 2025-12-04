// ========================================
// TYPES UTILISATEURS
// ========================================
export interface Client {
  id_client: number;
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe?: string;
  telephone?: string;
  adresse?: string;
  date_creation?: string;
  role?: string;
}

export interface Conseiller {
  id_conseiller: number;
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe?: string;
  specialite?: string;
  telephone?: string;
  actif?: number;
  date_creation?: string;
  role?: string;
}

export interface Admin {
  id_admin: number;
  nom: string;
  prenom: string;
  email: string;
  mot_de_passe?: string;
  role?: string;
  date_creation?: string;
}

export type UserType = 'client' | 'conseiller' | 'admin';

export interface AuthResponse {
  message: string;
  type: UserType;
  client?: Client;
  conseiller?: Conseiller;
  admin?: Admin;
}

// ========================================
// TYPES CATALOGUE
// ========================================
export interface Categorie {
  id_categorie: number;
  nom: string;
  description?: string;
}

export interface Produit {
  id_produit: number;
  id_categorie: number;
  nom: string;
  description?: string;
  prix: number;
  stock: number;
  unite?: string;
  image_url?: string;
  nom_categorie?: string;
}

export interface Favori {
  id_favori: number;
  id_client: number;
  id_produit: number;
  date_ajout: string;
  nom?: string;
  prix?: number;
  image_url?: string;
}

// ========================================
// TYPES COMMANDES
// ========================================
export interface ItemPanier {
  id_item: number;
  id_panier: number;
  id_client: number;
  id_produit: number;
  quantite: number;
  nom_produit?: string;
  prix?: number;
  image_url?: string;
}

export interface Commande {
  id_commande: number;
  id_client: number;
  date_commande: string;
  montant_total: number;
  statut: 'en_attente' | 'validee' | 'expediee' | 'livree' | 'annulee';
}

export interface DetailCommande {
  id_detail_commande: number;
  id_commande: number;
  id_produit: number;
  quantite: number;
  prix_unitaire: number;
  sous_total: number;
  nom_produit?: string;
}

// ========================================
// TYPES RENDEZ-VOUS
// ========================================
export interface Disponibilite {
  id_disponibilite: number;
  id_conseiller: number;
  date_jour: string;
  heure_debut: string;
  heure_fin: string;
  actif: boolean;
  nom_conseiller?: string;
}

export interface RendezVous {
  id_rdv: number;
  id_rendez_vous?: number; // Alias pour compatibilité
  id_client: number;
  id_conseiller: number;
  date_rdv: string;
  duree: number;
  canal: 'en_ligne' | 'en_magasin';
  statut: 'en_attente' | 'confirme' | 'annule' | 'termine';
  commentaire_client?: string;
  nom_client?: string;
  nom_conseiller?: string;
  conseiller_info?: {
    nom: string;
    prenom: string;
    specialite?: string;
  };
}

// ========================================
// TYPES PAIEMENT
// ========================================
export interface Paiement {
  id_paiement: number;
  id_commande: number;
  id_utilisateur?: number;
  montant: number;
  devise: string;
  statut: 'cree' | 'capture' | 'echoue';
  paypal_order_id?: string;
  paypal_capture_id?: string;
  date_paiement: string;
}

export interface OrdrePaiement {
  paypal_order_id: string;
  url_approbation: string;
}

// ========================================
// TYPES RÉPONSES API
// ========================================
export interface ApiResponse<T = any> {
  data?: T;
  message?: string;
  error?: string;
  erreur?: string;
}
