/**
 * CONFIGURATION CENTRALISÉE DES ENDPOINTS API
 * Toutes les routes backend organisées par service
 */

const BASE_URL = process.env.REACT_APP_API_URL || "http://127.0.0.1:9000";

// ========================================
// SERVICE AUTHENTIFICATION
// ========================================
export const AUTH_API = {
  connexionAuto: `${BASE_URL}/api/auth/connexion`,
  
  clientsListe: `${BASE_URL}/api/auth/clients/`,
  clientRecherche: (id: number) => `${BASE_URL}/api/auth/clients/recherche/${id}`,
  clientInscription: `${BASE_URL}/api/auth/clients/inscription`,
  clientModifier: (id: number) => `${BASE_URL}/api/auth/clients/modifier/${id}`,
  clientSupprimer: (id: number) => `${BASE_URL}/api/auth/clients/supprimer/${id}`,
  
  conseillersListe: `${BASE_URL}/api/auth/conseillers/`,
  conseillerRecherche: (id: number) => `${BASE_URL}/api/auth/conseillers/recherche/${id}`,
  conseillerAjouter: `${BASE_URL}/api/auth/conseillers/ajouter`,
  conseillerModifier: (id: number) => `${BASE_URL}/api/auth/conseillers/modifier/${id}`,
  conseillerSupprimer: (id: number) => `${BASE_URL}/api/auth/conseillers/supprimer/${id}`,
  
  adminsListe: `${BASE_URL}/api/auth/admins/`,
  adminRecherche: (id: number) => `${BASE_URL}/api/auth/admins/recherche/${id}`,
  adminAjouter: `${BASE_URL}/api/auth/admins/ajouter`,
  adminModifier: (id: number) => `${BASE_URL}/api/auth/admins/modifier/${id}`,
  adminSupprimer: (id: number) => `${BASE_URL}/api/auth/admins/supprimer/${id}`,
};

// ========================================
// SERVICE CATALOGUE
// ========================================
export const CATALOGUE_API = {
  categoriesAjouter: `${BASE_URL}/api/catalogue/categories/ajouter`,
  categoriesListe: `${BASE_URL}/api/catalogue/categories/all`,
  categorieRecherche: (id: number) => `${BASE_URL}/api/catalogue/categories/recherche/${id}`,
  
  produitsAjouter: `${BASE_URL}/api/catalogue/produits/ajouter`,
  produitsListe: `${BASE_URL}/api/catalogue/produits/all`,
  produitRecherche: (id: number) => `${BASE_URL}/api/catalogue/produits/recherche/${id}`,
  produitsParCategorie: (idCategorie: number) => `${BASE_URL}/api/catalogue/produits/categorie/${idCategorie}`,
  produitModifier: (id: number) => `${BASE_URL}/api/catalogue/produits/modifier/${id}`,
  produitSupprimer: (id: number) => `${BASE_URL}/api/catalogue/produits/supprimer/${id}`,
  produitsRecherche: `${BASE_URL}/api/catalogue/recherche`,
  
  favorisAjouter: `${BASE_URL}/api/catalogue/favoris/ajouter`,
  favorisListe: (idClient: number) => `${BASE_URL}/api/catalogue/favoris/all/${idClient}`,
  favoriSupprimer: (id: number) => `${BASE_URL}/api/catalogue/favoris/supprimer/${id}`,
  favoriSupprimerClientProduit: (idClient: number, idProduit: number) =>
    `${BASE_URL}/api/catalogue/favoris/supprimer/client/${idClient}/produit/${idProduit}`,
};

// ========================================
// SERVICE COMMANDES
// ========================================
export const COMMANDES_API = {
  panierAjouter: `${BASE_URL}/api/commandes/panier/ajouter`,
  panierRecherche: (idClient: number) => `${BASE_URL}/api/commandes/panier/recherche/${idClient}`,
  panierSupprimer: (idItem: number) => `${BASE_URL}/api/commandes/panier/supprimer/${idItem}`,
  panierVider: (idClient: number) => `${BASE_URL}/api/commandes/panier/vider/${idClient}`,
  
  commandesAjouter: `${BASE_URL}/api/commandes/commandes/ajouter`,
  commandesUtilisateur: (idClient: number) => `${BASE_URL}/api/commandes/commandes/all/${idClient}`,
  commandeModifierStatut: (idCommande: number) => `${BASE_URL}/api/commandes/commandes/modifier/${idCommande}/statut`,
  commandeSupprimer: (idCommande: number) => `${BASE_URL}/api/commandes/commandes/supprimer/${idCommande}`,
  
  detailsCommandesListe: (idCommande: number) => `${BASE_URL}/api/commandes/details_commandes/all/${idCommande}`,
  detailsCommandesAjouter: `${BASE_URL}/api/commandes/details_commandes/ajouter`,
};

// ========================================
// SERVICE RENDEZ-VOUS
// ========================================
export const RDV_API = {
  conseillersListe: `${BASE_URL}/api/rdv/conseillers/rdv/all`,
  conseillerRecherche: (idConseiller: number) => `${BASE_URL}/api/rdv/conseillers/recherche/${idConseiller}`,
  
  disponibilitesListe: `${BASE_URL}/api/rdv/disponibilites/all`,
  
  rendezvousAjouter: `${BASE_URL}/api/rdv/rendez_vous/ajouter`,
  rendezvousListe: `${BASE_URL}/api/rdv/rendez_vous/all`,
  rendezvousClient: (idClient: number) => `${BASE_URL}/api/rdv/rendez_vous/client/all/${idClient}`,
  rendezvousConseiller: (idConseiller: number) => `${BASE_URL}/api/rdv/rendez_vous/conseiller/all/${idConseiller}`,
  rendezvousModifierStatut: (idRdv: number) => `${BASE_URL}/api/rdv/rendez_vous/update/${idRdv}/statut`,
  rendezvousSupprimer: (idRdv: number) => `${BASE_URL}/api/rdv/rendez_vous/supprimer/${idRdv}`,
};

// ========================================
// SERVICE PAIEMENT
// ========================================
export const PAIEMENT_API = {
  paiementsCreerOrdre: `${BASE_URL}/api/paiement/creer-ordre`,
  paiementsCapturerOrdre: `${BASE_URL}/api/paiement/capturer-ordre`,
  paiementsUtilisateur: (idUtilisateur: number) => `${BASE_URL}/api/paiement/utilisateur/${idUtilisateur}`,
  paiementsDernier: `${BASE_URL}/api/paiement/dernier`,
  paiementsListe: `${BASE_URL}/api/paiement/all`,
};

// ========================================
// SERVICE PDF
// ========================================
export const PDF_API = {
  generer: `${BASE_URL}/api/pdf/generer`,
  document: (idDocument: number) => `${BASE_URL}/api/pdf/document/${idDocument}`,
  rdvDocuments: (idRdv: number) => `${BASE_URL}/api/pdf/rdv/${idRdv}`,
  telecharger: (filename: string) => `${BASE_URL}/api/pdf/pdfs/${filename}`,
  envoyer: (idDocument: number) => `${BASE_URL}/api/pdf/envoyer/${idDocument}`,
  health: `${BASE_URL}/api/pdf/health`,
};

// ========================================
// SERVICE ZOOM
// ========================================
export const ZOOM_API = {
  creerReunion: `${BASE_URL}/api/zoom/creer-reunion`,
  reunion: (idRdv: number) => `${BASE_URL}/api/zoom/reunion/${idRdv}`,
  supprimerReunion: (idRdv: number) => `${BASE_URL}/api/zoom/reunion/${idRdv}`,
  health: `${BASE_URL}/api/zoom/health`,
};

// ========================================
// SERVICE IA (Chatbot)
// ========================================
export const IA_API = {
  chat: `${BASE_URL}/api/ia/chat`,
  suggestions: `${BASE_URL}/api/ia/suggestions`,
  health: `${BASE_URL}/api/ia/health`,
};

export { BASE_URL };
