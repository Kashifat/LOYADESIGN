import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { commandesService } from '../services/commandesService';
import { ItemPanier } from '../types';
import { useAuth } from '../context/AuthContext';

const CartPage: React.FC = () => {
  const [cartItems, setCartItems] = useState<ItemPanier[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/connexion');
      return;
    }
    loadCart();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const loadCart = async () => {
    try {
      const clientId = (user as any)?.id_client;
      const data = await commandesService.getPanier(clientId);
      setCartItems(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement du panier');
    } finally {
      setLoading(false);
    }
  };

  const updateQuantity = async (idItem: number, idProduit: number, newQuantity: number) => {
    try {
      const clientId = (user as any)?.id_client;
      if (newQuantity < 1) return;
      // Supprimer l'ancien item
      await commandesService.supprimerDuPanier(idItem);
      // Réajouter avec nouvelle quantité
      await commandesService.ajouterAuPanier({
        id_client: clientId,
        id_produit: idProduit,
        quantite: newQuantity
      });
      await loadCart();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la mise à jour');
    }
  };

  const removeItem = async (idItem: number) => {
    try {
      await commandesService.supprimerDuPanier(idItem);
      await loadCart();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  const proceedToCheckout = async () => {
    try {
      const clientId = (user as any)?.id_client;
      const total = calculateTotal();
      
      // Créer la commande
      const commande = await commandesService.creerCommande({
        id_client: clientId,
        total: total,
        statut: 'en_attente'
      });
      
      const idCommande = commande.id_commande;
      
      // Ajouter tous les items du panier dans commande_items
      for (const item of cartItems) {
        await commandesService.ajouterDetailCommande({
          id_commande: idCommande,
          id_produit: item.id_produit,
          quantite: item.quantite,
          prix_unitaire: item.prix || 0
        });
      }
      
      alert(`Commande créée avec succès ! Numéro: ${idCommande}`);
      
      // Vider le panier après la commande
      await commandesService.viderPanier(clientId);
      
      // Rediriger vers la page de compte
      navigate('/compte');
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la création de la commande');
    }
  };

  const calculateTotal = () => {
    return cartItems.reduce((sum, item) => sum + ((item.prix || 0) * item.quantite), 0);
  };

  if (loading) return <div style={centerStyle}>Chargement...</div>;
  if (error) return <div style={errorStyle}>{error}</div>;

  return (
    <div style={containerStyle}>
      <h1>Mon Panier</h1>
      
      {cartItems.length === 0 ? (
        <div style={emptyStyle}>
          <p>Votre panier est vide</p>
          <button onClick={() => navigate('/produits')} style={buttonStyle}>
            Voir les produits
          </button>
        </div>
      ) : (
        <>
          <div style={itemsContainerStyle}>
            {cartItems.map((item) => (
              <div key={item.id_item} style={itemStyle}>
                <div style={itemInfoStyle}>
                  <h3>{item.nom_produit || 'Produit'}</h3>
                  <p style={priceStyle}>{(item.prix || 0).toFixed(2)} $ CAD / unité</p>
                </div>
                
                <div style={quantityControlStyle}>
                  <button 
                    onClick={() => updateQuantity(item.id_item, item.id_produit, item.quantite - 1)}
                    disabled={item.quantite <= 1}
                    style={quantityButtonStyle}
                  >
                    -
                  </button>
                  <span style={quantityDisplayStyle}>{item.quantite}</span>
                  <button 
                    onClick={() => updateQuantity(item.id_item, item.id_produit, item.quantite + 1)}
                    style={quantityButtonStyle}
                  >
                    +
                  </button>
                </div>
                
                <div style={subtotalStyle}>
                  {((item.prix || 0) * item.quantite).toFixed(2)} $ CAD
                </div>
                
                <button 
                  onClick={() => removeItem(item.id_item)}
                  style={removeButtonStyle}
                >
                  Supprimer
                </button>
              </div>
            ))}
          </div>
          
          <div style={totalSectionStyle}>
            <div style={totalRowStyle}>
              <span style={totalLabelStyle}>Total:</span>
              <span style={totalAmountStyle}>{calculateTotal().toFixed(2)} $ CAD</span>
            </div>
            <button 
              onClick={proceedToCheckout} 
              style={checkoutButtonStyle}
            >
              Passer la commande
            </button>
          </div>
        </>
      )}
    </div>
  );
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

const errorStyle: React.CSSProperties = {
  backgroundColor: '#f8d7da',
  color: '#721c24',
  padding: '20px',
  borderRadius: '8px',
  margin: '20px',
};

const emptyStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '60px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  marginTop: '30px',
};

const buttonStyle: React.CSSProperties = {
  padding: '12px 30px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '16px',
  cursor: 'pointer',
};

const itemsContainerStyle: React.CSSProperties = {
  marginTop: '30px',
};

const itemStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  backgroundColor: 'white',
  padding: '20px',
  borderRadius: '8px',
  marginBottom: '15px',
  boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
};

const itemInfoStyle: React.CSSProperties = {
  flex: 1,
};

const priceStyle: React.CSSProperties = {
  color: '#666',
  marginTop: '5px',
};

const quantityControlStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: '10px',
  marginRight: '30px',
};

const quantityButtonStyle: React.CSSProperties = {
  width: '30px',
  height: '30px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const quantityDisplayStyle: React.CSSProperties = {
  fontSize: '18px',
  fontWeight: 'bold',
  minWidth: '30px',
  textAlign: 'center',
};

const subtotalStyle: React.CSSProperties = {
  fontSize: '20px',
  fontWeight: 'bold',
  marginRight: '30px',
};

const removeButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const totalSectionStyle: React.CSSProperties = {
  marginTop: '40px',
  padding: '30px',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
};

const totalRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '20px',
};

const totalLabelStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: 'bold',
};

const totalAmountStyle: React.CSSProperties = {
  fontSize: '32px',
  fontWeight: 'bold',
  color: '#007bff',
};

const checkoutButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '15px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '18px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const paymentSectionStyle: React.CSSProperties = {
  marginTop: '30px',
  padding: '30px',
  backgroundColor: 'white',
  borderRadius: '12px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  border: '2px solid #667eea',
};

const paymentTitleStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: 'bold',
  marginBottom: '25px',
  color: '#333',
  textAlign: 'center',
};

const paymentInfoStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '25px',
  borderRadius: '8px',
  marginBottom: '25px',
};

const paymentDetailRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '12px 0',
  borderBottom: '1px solid #e0e0e0',
};

const paymentLabelStyle: React.CSSProperties = {
  fontSize: '15px',
  fontWeight: '600',
  color: '#555',
};

const paymentValueStyle: React.CSSProperties = {
  fontSize: '15px',
  color: '#333',
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
};

const paymentValueBoldStyle: React.CSSProperties = {
  fontSize: '20px',
  fontWeight: 'bold',
  color: '#28a745',
};

const paymentValueSmallStyle: React.CSSProperties = {
  fontSize: '12px',
  color: '#666',
  fontFamily: 'monospace',
  backgroundColor: '#f0f0f0',
  padding: '4px 8px',
  borderRadius: '4px',
};

const paymentStatusStyle: React.CSSProperties = {
  fontSize: '15px',
  color: '#ff9800',
  fontWeight: '600',
};

const paypalLogoStyle: React.CSSProperties = {
  height: '25px',
  marginRight: '5px',
};

const paymentActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '15px',
  marginBottom: '20px',
};

const paypalButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '15px 30px',
  backgroundColor: '#0070ba',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '18px',
  fontWeight: 'bold',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.3s',
};

const cancelButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '15px 30px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const paymentNoteStyle: React.CSSProperties = {
  backgroundColor: '#e3f2fd',
  padding: '15px',
  borderRadius: '6px',
  border: '1px solid #90caf9',
};

export default CartPage;
