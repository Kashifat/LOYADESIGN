import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { catalogueService } from '../services/catalogueService';
import { commandesService } from '../services/commandesService';
import { Produit } from '../types';
import { useAuth } from '../context/AuthContext';

const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { isAuthenticated, user } = useAuth();
  
  const [product, setProduct] = useState<Produit | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [addingToCart, setAddingToCart] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);

  useEffect(() => {
    if (id) {
      loadProduct();
      if (isAuthenticated) {
        checkFavoriteStatus();
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id, isAuthenticated]);

  const loadProduct = async () => {
    try {
      const data = await catalogueService.getProduit(parseInt(id!));
      setProduct(data);
    } catch (err: any) {
      setError(err.message || 'Produit non trouvé');
    } finally {
      setLoading(false);
    }
  };

  const checkFavoriteStatus = async () => {
    try {
      const clientId = (user as any)?.id_client;
      if (clientId && id) {
        const favorites = await catalogueService.getFavoris(clientId);
        const isFav = favorites.some(fav => fav.id_produit === parseInt(id));
        setIsFavorite(isFav);
      }
    } catch (err: any) {
      console.error('Erreur vérification favori:', err);
    }
  };

  const toggleFavorite = async () => {
    if (!isAuthenticated) {
      alert('Veuillez vous connecter pour ajouter des favoris');
      navigate('/connexion');
      return;
    }

    const clientId = (user as any)?.id_client;
    const produitId = product!.id_produit;

    try {
      if (isFavorite) {
        await catalogueService.supprimerFavoriClientProduit(clientId, produitId);
        setIsFavorite(false);
        alert('Retiré des favoris');
      } else {
        await catalogueService.ajouterFavori({
          id_client: clientId,
          id_produit: produitId,
          date_ajout: new Date().toISOString().split('T')[0]
        });
        setIsFavorite(true);
        alert('Ajouté aux favoris !');
      }
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la gestion du favori');
    }
  };

  const handleAddToCart = async () => {
    if (!isAuthenticated) {
      alert('Veuillez vous connecter pour ajouter au panier');
      navigate('/connexion');
      return;
    }

    setAddingToCart(true);
    try {
      const clientId = (user as any)?.id_client;
      await commandesService.ajouterAuPanier({
        id_client: clientId,
        id_produit: product!.id_produit,
        quantite: quantity
      });
      alert('Produit ajouté au panier !');
    } catch (err: any) {
      alert(err.message || 'Erreur lors de l\'ajout au panier');
    } finally {
      setAddingToCart(false);
    }
  };

  if (loading) return <div style={centerStyle}>Chargement...</div>;
  if (error || !product) return <div style={errorStyle}>{error || 'Produit non trouvé'}</div>;

  return (
    <div style={containerStyle}>
      <button onClick={() => navigate('/produits')} style={backButtonStyle}>
        ← Retour aux produits
      </button>

      <div style={contentStyle}>
        <div style={imageContainerStyle}>
          {product.image_url ? (
            <img src={product.image_url} alt={product.nom} style={imageStyle} />
          ) : (
            <div style={placeholderStyle}>Pas d'image</div>
          )}
        </div>

        <div style={infoStyle}>
          <div style={headerRowStyle}>
            <h1>{product.nom}</h1>
            <button
              onClick={toggleFavorite}
              style={{
                ...favoriteButtonStyle,
                backgroundColor: isFavorite ? '#ff6b6b' : '#f0f0f0',
                color: isFavorite ? 'white' : '#333',
              }}
              title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
            >
              {isFavorite ? '♥' : '♡'}
            </button>
          </div>
          <p style={descriptionStyle}>{product.description}</p>
          
          <div style={detailsStyle}>
            <p><strong>Catégorie:</strong> {product.id_categorie}</p>
            <p><strong>Description:</strong> {product.description}</p>
          </div>

          <p style={priceStyle}>{product.prix} $ CAD</p>
          
          <p style={product.stock > 0 ? stockAvailableStyle : stockUnavailableStyle}>
            {product.stock > 0 ? `En stock: ${product.stock} unités` : 'Rupture de stock'}
          </p>

          {product.stock > 0 && (
            <div style={actionsStyle}>
              <div style={quantityStyle}>
                <label>Quantité:</label>
                <input
                  type="number"
                  min="1"
                  max={product.stock}
                  value={quantity}
                  onChange={(e) => setQuantity(parseInt(e.target.value))}
                  style={inputStyle}
                />
              </div>
              
              <button 
                onClick={handleAddToCart} 
                disabled={addingToCart}
                style={addButtonStyle}
              >
                {addingToCart ? 'Ajout...' : 'Ajouter au panier'}
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  padding: '40px',
  maxWidth: '1200px',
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

const backButtonStyle: React.CSSProperties = {
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  padding: '10px 20px',
  borderRadius: '4px',
  marginBottom: '20px',
  cursor: 'pointer',
};

const contentStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: '1fr 1fr',
  gap: '40px',
  marginTop: '20px',
};

const imageContainerStyle: React.CSSProperties = {
  backgroundColor: '#f5f5f5',
  borderRadius: '8px',
  overflow: 'hidden',
};

const imageStyle: React.CSSProperties = {
  width: '100%',
  height: 'auto',
};

const placeholderStyle: React.CSSProperties = {
  height: '400px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  color: '#999',
};

const infoStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const headerRowStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '1rem',
};

const favoriteButtonStyle: React.CSSProperties = {
  width: '50px',
  height: '50px',
  borderRadius: '50%',
  border: 'none',
  fontSize: '28px',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  transition: 'all 0.3s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: '16px',
  lineHeight: '1.6',
  color: '#555',
  marginBottom: '20px',
};

const detailsStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '15px',
  borderRadius: '4px',
  marginBottom: '20px',
};

const priceStyle: React.CSSProperties = {
  fontSize: '32px',
  fontWeight: 'bold',
  color: '#007bff',
  marginBottom: '10px',
};

const stockAvailableStyle: React.CSSProperties = {
  color: '#28a745',
  fontWeight: 'bold',
  marginBottom: '20px',
};

const stockUnavailableStyle: React.CSSProperties = {
  color: '#dc3545',
  fontWeight: 'bold',
  marginBottom: '20px',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'flex-end',
  gap: '20px',
};

const quantityStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const inputStyle: React.CSSProperties = {
  padding: '12px',
  fontSize: '16px',
  border: '1px solid #ddd',
  borderRadius: '4px',
  marginTop: '5px',
  width: '100px',
};

const addButtonStyle: React.CSSProperties = {
  padding: '12px 30px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

export default ProductDetailPage;
