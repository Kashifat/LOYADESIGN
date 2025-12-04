import React, { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { catalogueService } from '../services/catalogueService';
import { Produit, Favori } from '../types';
import { useAuth } from '../context/AuthContext';

const ProductsPage: React.FC = () => {
  const [products, setProducts] = useState<Produit[]>([]);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { isAuthenticated, user } = useAuth();
  const location = useLocation() as any;
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategorie, setFilterCategorie] = useState<number | 'tous'>('tous');
  const [sortBy, setSortBy] = useState<'nom' | 'prix_asc' | 'prix_desc'>('nom');

  useEffect(() => {
    loadProducts();
    if (isAuthenticated) {
      loadFavorites();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthenticated]);

  // Initialisation depuis le chat (state navigation)
  useEffect(() => {
    const st = location?.state || {};
    if (typeof st.searchTerm === 'string') setSearchTerm(st.searchTerm);
    if (st.id_categorie !== undefined) setFilterCategorie(st.id_categorie);
    // prix_min / prix_max non gérés dans l'UI actuelle; on pourrait les afficher plus tard
  }, [location?.state]);

  const loadProducts = async () => {
    try {
      const data = await catalogueService.getProduits();
      setProducts(data);
    } catch (err: any) {
      setError(err.message || 'Erreur de chargement des produits');
    } finally {
      setLoading(false);
    }
  };

  const loadFavorites = async () => {
    try {
      const clientId = (user as any)?.id_client;
      if (clientId) {
        const data = await catalogueService.getFavoris(clientId);
        const favIds = data.map((fav: Favori) => fav.id_produit);
        setFavorites(favIds);
      }
    } catch (err: any) {
      console.error('Erreur chargement favoris:', err);
    }
  };

  const toggleFavorite = async (idProduit: number) => {
    if (!isAuthenticated) {
      alert('Veuillez vous connecter pour ajouter des favoris');
      return;
    }

    const clientId = (user as any)?.id_client;
    const isFavorite = favorites.includes(idProduit);

    try {
      if (isFavorite) {
        await catalogueService.supprimerFavoriClientProduit(clientId, idProduit);
        setFavorites(favorites.filter(id => id !== idProduit));
      } else {
        await catalogueService.ajouterFavori({
          id_client: clientId,
          id_produit: idProduit,
          date_ajout: new Date().toISOString().split('T')[0]
        });
        setFavorites([...favorites, idProduit]);
      }
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la gestion du favori');
    }
  };

  const filteredProducts = products
    .filter(p => {
      const matchesSearch = p.nom.toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategorie = filterCategorie === 'tous' || p.id_categorie === filterCategorie;
      return matchesSearch && matchesCategorie;
    })
    .sort((a, b) => {
      if (sortBy === 'nom') return a.nom.localeCompare(b.nom);
      if (sortBy === 'prix_asc') return a.prix - b.prix;
      if (sortBy === 'prix_desc') return b.prix - a.prix;
      return 0;
    });

  const categories = Array.from(new Set(products.map(p => p.id_categorie)));

  if (loading) return <div style={centerStyle}>Chargement...</div>;
  if (error) return <div style={errorStyle}>{error}</div>;

  return (
    <div style={containerStyle}>
      <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', color: '#1a1a2e' }}>Nos Produits</h1>
      <p style={{ color: '#666', fontSize: '1.1rem', marginBottom: '2rem' }}>Découvrez notre sélection de matériaux premium</p>
      
      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher un produit..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
        <select value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value === 'tous' ? 'tous' : parseInt(e.target.value))} style={selectStyle}>
          <option value="tous">Toutes les catégories</option>
          {categories.map(catId => {
            const prod = products.find(p => p.id_categorie === catId);
            return <option key={catId} value={catId}>{prod?.nom_categorie || `Catégorie ${catId}`}</option>;
          })}
        </select>
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} style={selectStyle}>
          <option value="nom">Trier par Nom</option>
          <option value="prix_asc">Prix croissant</option>
          <option value="prix_desc">Prix décroissant</option>
        </select>
      </div>

      <div style={gridStyle}>
        {filteredProducts.map((product) => {
          const isFavorite = favorites.includes(product.id_produit);
          return (
            <div key={product.id_produit} style={cardStyle}>
              {product.image_url && (
                <div style={imageContainerStyle}>
                  <img 
                    src={product.image_url} 
                    alt={product.nom} 
                    style={imageStyle}
                  />
                  <button
                    onClick={() => toggleFavorite(product.id_produit)}
                    style={{
                      ...favoriteButtonStyle,
                      backgroundColor: isFavorite ? '#ff6b6b' : 'rgba(255,255,255,0.9)',
                      color: isFavorite ? 'white' : '#333',
                    }}
                    title={isFavorite ? 'Retirer des favoris' : 'Ajouter aux favoris'}
                  >
                    {isFavorite ? '♥' : '♡'}
                  </button>
                </div>
              )}
              <div style={cardBodyStyle}>
                <h3>{product.nom}</h3>
                <p style={descriptionStyle}>{product.description}</p>
                <p style={priceStyle}>{product.prix} $ CAD</p>
                <p style={stockStyle}>
                  {product.stock > 0 ? `En stock: ${product.stock}` : 'Rupture de stock'}
                </p>
                <Link to={`/produits/${product.id_produit}`} style={buttonStyle}>
                  Voir détails
                </Link>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  padding: '3rem 2rem',
  maxWidth: '1400px',
  margin: '0 auto',
};

const centerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '100px',
  fontSize: '1.2rem',
  color: '#666',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee',
  color: '#c33',
  padding: '1.5rem',
  borderRadius: '12px',
  margin: '2rem',
  border: '1px solid #fcc',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
  gap: '2rem',
  marginTop: '2rem',
};

const filterBarStyle: React.CSSProperties = {
  display: 'flex',
  gap: '15px',
  marginBottom: '30px',
  flexWrap: 'wrap',
};

const searchInputStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '250px',
  padding: '12px 16px',
  fontSize: '16px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
};

const selectStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '16px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
  backgroundColor: 'white',
  cursor: 'pointer',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '16px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  overflow: 'hidden',
  transition: 'all 0.3s',
  cursor: 'pointer',
};

const imageContainerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '240px',
};

const imageStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const favoriteButtonStyle: React.CSSProperties = {
  position: 'absolute',
  top: '15px',
  right: '15px',
  width: '45px',
  height: '45px',
  borderRadius: '50%',
  border: 'none',
  fontSize: '24px',
  cursor: 'pointer',
  boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
  transition: 'all 0.3s',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  zIndex: 10,
};

const cardBodyStyle: React.CSSProperties = {
  padding: '1.5rem',
};

const descriptionStyle: React.CSSProperties = {
  color: '#666',
  fontSize: '0.9rem',
  marginBottom: '1rem',
  lineHeight: '1.5',
  display: '-webkit-box',
  WebkitLineClamp: 2,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const priceStyle: React.CSSProperties = {
  fontSize: '1.8rem',
  fontWeight: 'bold',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  marginBottom: '0.5rem',
};

const stockStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  color: '#28a745',
  marginBottom: '1rem',
  fontWeight: '500',
};

const buttonStyle: React.CSSProperties = {
  display: 'block',
  width: '100%',
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  textDecoration: 'none',
  borderRadius: '10px',
  textAlign: 'center',
  fontWeight: '600',
  transition: 'all 0.3s',
};

export default ProductsPage;
