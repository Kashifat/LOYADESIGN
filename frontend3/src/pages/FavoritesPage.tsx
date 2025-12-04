import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { catalogueService } from '../services/catalogueService';
import { Favori } from '../types';

const FavoritesPage: React.FC = () => {
  const { isAuthenticated, user } = useAuth();
  const [favorites, setFavorites] = useState<Favori[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/connexion');
      return;
    }
    loadFavorites();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  const loadFavorites = async () => {
    try {
      const clientId = (user as any)?.id_client;
      if (!clientId) throw new Error('Client ID non trouvé');
      const data = await catalogueService.getFavoris(clientId);
      setFavorites(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement des favoris');
    } finally {
      setLoading(false);
    }
  };

  const removeFavorite = async (idProduit: number) => {
    try {
      const clientId = (user as any)?.id_client;
      if (!clientId) throw new Error('Client ID non trouvé');
      await catalogueService.supprimerFavoriClientProduit(clientId, idProduit);
      await loadFavorites();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  if (loading) return <div style={centerStyle}>Chargement...</div>;
  if (error) return <div style={errorStyle}>{error}</div>;

  return (
    <div style={containerStyle}>
      <h1>Mes Favoris</h1>
      
      {favorites.length === 0 ? (
        <div style={emptyStyle}>
          <p>Aucun favori pour le moment</p>
          <button onClick={() => navigate('/produits')} style={buttonStyle}>
            Découvrir les produits
          </button>
        </div>
      ) : (
        <div style={gridStyle}>
          {favorites.map((fav) => (
            <div key={fav.id_produit} style={cardStyle}>
              {fav.image_url && (
                <img 
                  src={fav.image_url} 
                  alt={fav.nom || 'Produit'} 
                  style={imageStyle}
                />
              )}
              <div style={cardBodyStyle}>
                <h3>{fav.nom || 'Produit sans nom'}</h3>
                <p style={priceStyle}>{fav.prix ? `${fav.prix} $ CAD` : 'Prix non disponible'}</p>
                
                <div style={actionsStyle}>
                  <button 
                    onClick={() => navigate(`/produits/${fav.id_produit}`)}
                    style={viewButtonStyle}
                  >
                    Voir détails
                  </button>
                  <button 
                    onClick={() => removeFavorite(fav.id_produit)}
                    style={removeButtonStyle}
                  >
                    Retirer
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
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

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
  gap: '20px',
  marginTop: '30px',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '8px',
  boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
  overflow: 'hidden',
};

const imageStyle: React.CSSProperties = {
  width: '100%',
  height: '200px',
  objectFit: 'cover',
};

const cardBodyStyle: React.CSSProperties = {
  padding: '20px',
};



const priceStyle: React.CSSProperties = {
  fontSize: '24px',
  fontWeight: 'bold',
  color: '#007bff',
  marginBottom: '15px',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '10px',
};

const viewButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  backgroundColor: '#007bff',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

const removeButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '4px',
  cursor: 'pointer',
};

export default FavoritesPage;
