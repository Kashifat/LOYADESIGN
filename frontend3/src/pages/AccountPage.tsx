import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { commandesService } from '../services/commandesService';
import { paiementService } from '../services/paiementService';
import { Commande, DetailCommande } from '../types';

// Déclaration pour PayPal
declare global {
  interface Window {
    paypal?: any;
  }
}

const AccountPage: React.FC = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const [orders, setOrders] = useState<Commande[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedOrder, setSelectedOrder] = useState<Commande | null>(null);
  const [orderDetails, setOrderDetails] = useState<DetailCommande[]>([]);
  const [loadingDetails, setLoadingDetails] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/connexion');
      return;
    }
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const loadOrders = async () => {
    try {
      const clientId = (user as any)?.id_client;
      const data = await commandesService.getCommandes(clientId);
      setOrders(data);
    } catch (err: any) {
      console.error('Erreur chargement commandes:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const handleOrderClick = async (order: Commande) => {
    setSelectedOrder(order);
    setLoadingDetails(true);
    try {
      const details = await commandesService.getDetailsCommande(order.id_commande);
      setOrderDetails(details);
    } catch (err) {
      console.error('Erreur chargement détails:', err);
    } finally {
      setLoadingDetails(false);
    }
  };

  const handlePayment = async (order: Commande) => {
    try {
      // Créer l'ordre PayPal via le backend
      const ordrePaypal = await paiementService.creerOrdre({
        id_commande: order.id_commande,
        id_utilisateur: order.id_client,
        montant: order.montant_total,
        devise: 'CAD'
      });

      // Rediriger vers PayPal pour le paiement
      if (ordrePaypal.url_approbation) {
        window.location.href = ordrePaypal.url_approbation;
      } else {
        alert('Erreur: Impossible de générer le lien de paiement');
      }
    } catch (err: any) {
      console.error('Erreur création ordre PayPal:', err);
      alert(err.message || 'Erreur lors de la création du paiement');
    }
  };

  const closeModal = () => {
    setSelectedOrder(null);
    setOrderDetails([]);
  };

  if (loading) return <div style={centerStyle}>Chargement...</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1>Mon Compte</h1>
        <button onClick={handleLogout} style={logoutButtonStyle}>
          Déconnexion
        </button>
      </div>

      <div style={profileSectionStyle}>
        <h2>Informations personnelles</h2>
        <div style={infoGridStyle}>
          <div>
            <strong>Nom:</strong> {(user as any)?.nom}
          </div>
          <div>
            <strong>Prénom:</strong> {(user as any)?.prenom}
          </div>
          <div>
            <strong>Email:</strong> {(user as any)?.email}
          </div>
          <div>
            <strong>Téléphone:</strong> {(user as any)?.telephone}
          </div>
        </div>
      </div>

      <div style={ordersSectionStyle}>
        <h2>Mes Commandes</h2>
        {orders.length === 0 ? (
          <p style={emptyStyle}>Aucune commande</p>
        ) : (
          <div style={ordersListStyle}>
            {orders.map((order) => (
              <div 
                key={order.id_commande} 
                style={orderCardStyle}
                onClick={() => handleOrderClick(order)}
              >
                <div style={orderHeaderStyle}>
                  <span style={orderIdStyle}>Commande du {new Date(order.date_commande).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                  <span style={getStatusStyle(order.statut)}>{formatStatus(order.statut)}</span>
                </div>
                <div style={orderDetailsStyle}>
                  <p>Heure: {new Date(order.date_commande).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}</p>
                  <p style={orderTotalStyle}>Total: {order.montant_total || 0} $ CAD</p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal détails commande */}
      {selectedOrder && (
        <div style={modalOverlayStyle} onClick={closeModal}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <h2>Détails de votre commande</h2>
              <button onClick={closeModal} style={closeButtonStyle}>×</button>
            </div>

            <div style={modalBodyStyle}>
              <div style={orderInfoStyle}>
                <p><strong>Date:</strong> {new Date(selectedOrder.date_commande).toLocaleDateString()}</p>
                <p><strong>Statut:</strong> <span style={getStatusStyle(selectedOrder.statut)}>{formatStatus(selectedOrder.statut)}</span></p>
                <p><strong>Total:</strong> {selectedOrder.montant_total.toFixed(2)} $ CAD</p>
              </div>

              {loadingDetails ? (
                <p style={centerStyle}>Chargement des détails...</p>
              ) : (
                <>
                  <div style={detailsTableStyle}>
                    <h3>Articles commandés</h3>
                    <table style={tableStyle}>
                      <thead>
                        <tr>
                          <th style={thStyle}>Produit</th>
                          <th style={thStyle}>Quantité</th>
                          <th style={thStyle}>Prix unitaire</th>
                          <th style={thStyle}>Sous-total</th>
                        </tr>
                      </thead>
                      <tbody>
                        {orderDetails.map((detail) => (
                          <tr key={detail.id_detail_commande}>
                            <td style={tdStyle}>{detail.nom_produit || `Produit #${detail.id_produit}`}</td>
                            <td style={tdStyle}>{detail.quantite}</td>
                            <td style={tdStyle}>{detail.prix_unitaire.toFixed(2)} $</td>
                            <td style={tdStyle}>{detail.sous_total.toFixed(2)} $</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {/* Bouton Payer si commande en attente */}
                  {selectedOrder.statut === 'en_attente' && (
                    <div style={paymentSectionStyle}>
                      <button 
                        onClick={() => handlePayment(selectedOrder)} 
                        style={payButtonStyle}
                      >
                        Payer
                      </button>
                    </div>
                  )}
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const getStatusStyle = (status: string): React.CSSProperties => {
  const baseStyle: React.CSSProperties = {
    padding: '5px 15px',
    borderRadius: '20px',
    fontSize: '14px',
    fontWeight: 'bold',
  };

  const statusNormalized = status.toLowerCase().replace('_', ' ');
  
  switch (statusNormalized) {
    case 'en attente':
      return { ...baseStyle, backgroundColor: '#ffc107', color: '#000' };
    case 'validee':
    case 'validée':
      return { ...baseStyle, backgroundColor: '#28a745', color: '#fff' };
    case 'expediee':
    case 'expédiée':
      return { ...baseStyle, backgroundColor: '#17a2b8', color: '#fff' };
    case 'livree':
    case 'livrée':
      return { ...baseStyle, backgroundColor: '#007bff', color: '#fff' };
    case 'annulee':
    case 'annulée':
      return { ...baseStyle, backgroundColor: '#dc3545', color: '#fff' };
    default:
      return { ...baseStyle, backgroundColor: '#6c757d', color: '#fff' };
  }
};

const formatStatus = (status: string): string => {
  return status.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase());
};

const containerStyle: React.CSSProperties = {
  padding: '40px',
  maxWidth: '1000px',
  margin: '0 auto',
};

const centerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '100px',
  fontSize: '20px',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '30px',
};

const logoutButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const profileSectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '8px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  marginBottom: '30px',
};

const infoGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '15px',
  marginTop: '20px',
};

const ordersSectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '8px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  color: '#666',
  padding: '20px',
};

const ordersListStyle: React.CSSProperties = {
  marginTop: '20px',
};

const orderCardStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '20px',
  borderRadius: '8px',
  marginBottom: '15px',
  cursor: 'pointer',
  transition: 'transform 0.2s, box-shadow 0.2s',
};

const orderHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '10px',
};

const orderIdStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: 'bold',
};

const orderDetailsStyle: React.CSSProperties = {
  color: '#666',
};

const orderTotalStyle: React.CSSProperties = {
  fontSize: '20px',
  fontWeight: 'bold',
  color: '#007bff',
  marginTop: '10px',
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '12px',
  width: '90%',
  maxWidth: '800px',
  maxHeight: '90vh',
  overflow: 'auto',
  boxShadow: '0 10px 25px rgba(0,0,0,0.3)',
};

const modalHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '20px 30px',
  borderBottom: '1px solid #dee2e6',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  borderTopLeftRadius: '12px',
  borderTopRightRadius: '12px',
};

const closeButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  fontSize: '32px',
  color: 'white',
  cursor: 'pointer',
  lineHeight: '1',
};

const modalBodyStyle: React.CSSProperties = {
  padding: '30px',
};

const orderInfoStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '20px',
  borderRadius: '8px',
  marginBottom: '20px',
};

const detailsTableStyle: React.CSSProperties = {
  marginTop: '20px',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
  marginTop: '15px',
};

const thStyle: React.CSSProperties = {
  backgroundColor: '#667eea',
  color: 'white',
  padding: '12px',
  textAlign: 'left',
  fontWeight: 'bold',
};

const tdStyle: React.CSSProperties = {
  padding: '12px',
  borderBottom: '1px solid #dee2e6',
};

const paymentSectionStyle: React.CSSProperties = {
  marginTop: '30px',
  padding: '20px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  textAlign: 'center',
};

const payButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '15px 30px',
  backgroundColor: '#0070ba',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '18px',
  fontWeight: 'bold',
  cursor: 'pointer',
  transition: 'background-color 0.3s',
};

export default AccountPage;
