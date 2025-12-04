import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';

interface InspirationImage {
  id: number;
  titre: string;
  description: string;
  image_url: string;
  categorie: 'interieur' | 'exterieur' | 'meuble';
  date_ajout: string;
}

const InspirationPage: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const [selectedImage, setSelectedImage] = useState<InspirationImage | null>(null);
  
  // Images par défaut
  const defaultImages: InspirationImage[] = [
    {
      id: 1,
      titre: 'Salon Moderne Minimaliste',
      description: 'Un espace de vie épuré avec des lignes épurées et une palette de couleurs neutres. Parfait pour créer une ambiance zen et relaxante.',
      image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-15',
    },
    {
      id: 2,
      titre: 'Cuisine Contemporaine',
      description: 'Design moderne avec îlot central, finitions en bois naturel et éclairage ambiant. L\'alliance parfaite entre fonctionnalité et esthétique.',
      image_url: 'https://images.unsplash.com/photo-1556912173-3bb406ef7e77?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-14',
    },
    {
      id: 3,
      titre: 'Terrasse Extérieure Chaleureuse',
      description: 'Aménagement extérieur avec mobilier confortable et plantes luxuriantes. Créez votre oasis de détente en plein air.',
      image_url: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?w=800',
      categorie: 'exterieur',
      date_ajout: '2025-11-13',
    },
    {
      id: 4,
      titre: 'Bureau à Domicile Élégant',
      description: 'Espace de travail inspirant avec rangements intégrés et éclairage naturel optimal. Productivité et confort réunis.',
      image_url: 'https://images.unsplash.com/photo-1587825140708-dfaf72ae4b04?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-12',
    },
    {
      id: 5,
      titre: 'Chambre Scandinave',
      description: 'Design nordique avec textiles doux, tons clairs et matériaux naturels. L\'essence du hygge scandinave.',
      image_url: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-11',
    },
    {
      id: 6,
      titre: 'Bibliothèque sur Mesure',
      description: 'Meuble bibliothèque en bois massif avec finition artisanale. Un classique intemporel pour les amoureux des livres.',
      image_url: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800',
      categorie: 'meuble',
      date_ajout: '2025-11-10',
    },
    {
      id: 7,
      titre: 'Jardin Zen Japonais',
      description: 'Aménagement paysager inspiré de la philosophie zen avec rochers, graviers et végétation minimaliste.',
      image_url: 'https://images.unsplash.com/photo-1585409677983-0f6c41ca9c3b?w=800',
      categorie: 'exterieur',
      date_ajout: '2025-11-09',
    },
    {
      id: 8,
      titre: 'Table à Manger Artisanale',
      description: 'Table en bois brut avec pieds en acier noir. Pièce maîtresse pour vos repas conviviaux.',
      image_url: 'https://images.unsplash.com/photo-1595428774223-ef52624120d2?w=800',
      categorie: 'meuble',
      date_ajout: '2025-11-08',
    },
    {
      id: 9,
      titre: 'Salle de Bain Spa',
      description: 'Ambiance relaxante avec baignoire autoportante, carrelage en marbre et éclairage tamisé.',
      image_url: 'https://images.unsplash.com/photo-1620626011761-996317b8d101?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-07',
    },
    {
      id: 10,
      titre: 'Pergola avec Éclairage',
      description: 'Structure extérieure en bois avec guirlandes lumineuses pour des soirées magiques sous les étoiles.',
      image_url: 'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?w=800',
      categorie: 'exterieur',
      date_ajout: '2025-11-06',
    },
    {
      id: 11,
      titre: 'Canapé Modulaire Design',
      description: 'Meuble polyvalent et confortable avec tissus haut de gamme. Adaptez la configuration à vos besoins.',
      image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800',
      categorie: 'meuble',
      date_ajout: '2025-11-05',
    },
    {
      id: 12,
      titre: 'Entrée Accueillante',
      description: 'Hall d\'entrée moderne avec console, miroir décoratif et rangements pratiques. La première impression compte.',
      image_url: 'https://images.unsplash.com/photo-1618220179428-22790b461013?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-04',
    },
  ];
  
  // Charger les images depuis localStorage ou utiliser les images par défaut
  const [images, setImages] = useState<InspirationImage[]>(() => {
    const savedImages = localStorage.getItem('inspiration_images');
    if (savedImages) {
      const parsed = JSON.parse(savedImages);
      // Si localStorage contient seulement l'image par défaut, utiliser toutes les images par défaut
      return parsed.length > 1 ? parsed : defaultImages;
    }
    return defaultImages;
  });

  const [filtreCategorie, setFiltreCategorie] = useState<'tous' | 'interieur' | 'exterieur' | 'meuble'>('tous');
  const [searchTerm, setSearchTerm] = useState('');

  const imagesFiltrees = images.filter(img => {
    const matchesCategorie = filtreCategorie === 'tous' || img.categorie === filtreCategorie;
    const matchesSearch = img.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         img.description.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategorie && matchesSearch;
  });

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={titleStyle}>✨ Galerie d'Inspiration</h1>
        <p style={subtitleStyle}>
          Découvrez nos réalisations et laissez-vous inspirer pour votre prochain projet de décoration
        </p>
      </div>

      {/* Filtres */}
      <div style={filtersContainerStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher une inspiration..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
        <div style={categoriesStyle}>
          <button
            onClick={() => setFiltreCategorie('tous')}
            style={{
              ...categoryBtnStyle,
              backgroundColor: filtreCategorie === 'tous' ? '#667eea' : 'white',
              color: filtreCategorie === 'tous' ? 'white' : '#333',
            }}
          >
            Tous ({images.length})
          </button>
          <button
            onClick={() => setFiltreCategorie('interieur')}
            style={{
              ...categoryBtnStyle,
              backgroundColor: filtreCategorie === 'interieur' ? '#667eea' : 'white',
              color: filtreCategorie === 'interieur' ? 'white' : '#333',
            }}
          >
            🏠 Intérieur ({images.filter(i => i.categorie === 'interieur').length})
          </button>
          <button
            onClick={() => setFiltreCategorie('exterieur')}
            style={{
              ...categoryBtnStyle,
              backgroundColor: filtreCategorie === 'exterieur' ? '#667eea' : 'white',
              color: filtreCategorie === 'exterieur' ? 'white' : '#333',
            }}
          >
            🌳 Extérieur ({images.filter(i => i.categorie === 'exterieur').length})
          </button>
          <button
            onClick={() => setFiltreCategorie('meuble')}
            style={{
              ...categoryBtnStyle,
              backgroundColor: filtreCategorie === 'meuble' ? '#667eea' : 'white',
              color: filtreCategorie === 'meuble' ? 'white' : '#333',
            }}
          >
            🪑 Meubles ({images.filter(i => i.categorie === 'meuble').length})
          </button>
        </div>
      </div>

      {/* Grille Pinterest */}
      <div style={masonryGridStyle}>
        {imagesFiltrees.map((image) => (
          <div key={image.id} style={cardStyle} onClick={() => setSelectedImage(image)}>
            <div style={imageContainerStyle}>
              <img
                src={image.image_url}
                alt={image.titre}
                style={imageStyle}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+non+disponible';
                }}
              />
              <div style={overlayStyle}>
                <div style={categoryBadgeStyle}>
                  {image.categorie === 'interieur' && '🏠 Intérieur'}
                  {image.categorie === 'exterieur' && '🌳 Extérieur'}
                  {image.categorie === 'meuble' && '🪑 Meuble'}
                </div>
              </div>
            </div>
            <div style={contentStyle}>
              <h3 style={imageTitleStyle}>{image.titre}</h3>
              <p style={descriptionStyle}>{image.description}</p>
              <div style={footerStyle}>
                <span style={dateStyle}>
                  📅 {new Date(image.date_ajout).toLocaleDateString('fr-CA')}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Modal d'affichage de l'image */}
      {selectedImage && (
        <div style={modalOverlayStyle} onClick={() => setSelectedImage(null)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <button style={closeButtonStyle} onClick={() => setSelectedImage(null)}>
              ✕
            </button>
            <img
              src={selectedImage.image_url}
              alt={selectedImage.titre}
              style={modalImageStyle}
              onError={(e) => {
                (e.target as HTMLImageElement).src = 'https://via.placeholder.com/800x600?text=Image+non+disponible';
              }}
            />
            <div style={modalInfoStyle}>
              <div style={modalCategoryBadgeStyle}>
                {selectedImage.categorie === 'interieur' && '🏠 Intérieur'}
                {selectedImage.categorie === 'exterieur' && '🌳 Extérieur'}
                {selectedImage.categorie === 'meuble' && '🪑 Meuble'}
              </div>
              <h2 style={modalTitleStyle}>{selectedImage.titre}</h2>
              <p style={modalDescriptionStyle}>{selectedImage.description}</p>
              <p style={modalDateStyle}>
                📅 Ajouté le {new Date(selectedImage.date_ajout).toLocaleDateString('fr-FR', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </p>
            </div>
          </div>
        </div>
      )}

      {imagesFiltrees.length === 0 && (
        <div style={emptyStateStyle}>
          <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>🔍</div>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>
            Aucune inspiration trouvée pour cette recherche
          </p>
        </div>
      )}
    </div>
  );
};

// ========== STYLES ==========

const containerStyle: React.CSSProperties = {
  minHeight: 'calc(100vh - 300px)',
  padding: '2rem',
  background: 'linear-gradient(135deg, #f5f7fa 0%, #c3cfe2 100%)',
};

const headerStyle: React.CSSProperties = {
  textAlign: 'center',
  marginBottom: '3rem',
};

const titleStyle: React.CSSProperties = {
  fontSize: '3rem',
  fontWeight: 'bold',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  WebkitBackgroundClip: 'text',
  WebkitTextFillColor: 'transparent',
  marginBottom: '1rem',
};

const subtitleStyle: React.CSSProperties = {
  fontSize: '1.2rem',
  color: '#666',
  maxWidth: '800px',
  margin: '0 auto',
};

const filtersContainerStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  marginBottom: '3rem',
};

const searchInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 20px',
  fontSize: '16px',
  border: '2px solid #e0e0e0',
  borderRadius: '10px',
  marginBottom: '1.5rem',
};

const categoriesStyle: React.CSSProperties = {
  display: 'flex',
  gap: '12px',
  flexWrap: 'wrap',
  justifyContent: 'center',
};

const categoryBtnStyle: React.CSSProperties = {
  padding: '10px 20px',
  border: '2px solid #e0e0e0',
  borderRadius: '25px',
  fontSize: '15px',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const masonryGridStyle: React.CSSProperties = {
  columnCount: 3,
  columnGap: '1.5rem',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '16px',
  overflow: 'hidden',
  marginBottom: '1.5rem',
  breakInside: 'avoid',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'transform 0.3s, box-shadow 0.3s',
  cursor: 'pointer',
};

const imageContainerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  overflow: 'hidden',
};

const imageStyle: React.CSSProperties = {
  width: '100%',
  height: 'auto',
  display: 'block',
  transition: 'transform 0.3s',
};

const overlayStyle: React.CSSProperties = {
  position: 'absolute',
  top: 0,
  left: 0,
  right: 0,
  padding: '1rem',
  background: 'linear-gradient(180deg, rgba(0,0,0,0.3) 0%, transparent 100%)',
};

const categoryBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '6px 14px',
  backgroundColor: 'rgba(255,255,255,0.95)',
  borderRadius: '20px',
  fontSize: '13px',
  fontWeight: '600',
  color: '#333',
};

const contentStyle: React.CSSProperties = {
  padding: '1.5rem',
};

const imageTitleStyle: React.CSSProperties = {
  fontSize: '1.3rem',
  fontWeight: 'bold',
  color: '#333',
  marginBottom: '0.8rem',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  color: '#666',
  lineHeight: '1.6',
  marginBottom: '1rem',
};

const footerStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  paddingTop: '1rem',
  borderTop: '1px solid #f0f0f0',
};

const dateStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  color: '#999',
};

const favoriteIconStyle: React.CSSProperties = {
  background: 'none',
  border: 'none',
  fontSize: '1.5rem',
  cursor: 'pointer',
  color: '#999',
  transition: 'color 0.3s',
};

const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '4rem 2rem',
  backgroundColor: 'white',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.85)',
  zIndex: 1000,
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  padding: '2rem',
  cursor: 'pointer',
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '20px',
  maxWidth: '1200px',
  maxHeight: '90vh',
  overflow: 'auto',
  position: 'relative',
  cursor: 'default',
  boxShadow: '0 10px 50px rgba(0,0,0,0.3)',
};

const closeButtonStyle: React.CSSProperties = {
  position: 'absolute',
  top: '1rem',
  right: '1rem',
  background: 'white',
  border: 'none',
  borderRadius: '50%',
  width: '40px',
  height: '40px',
  fontSize: '1.5rem',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  boxShadow: '0 2px 10px rgba(0,0,0,0.2)',
  zIndex: 10,
  color: '#333',
  transition: 'all 0.3s',
};

const modalImageStyle: React.CSSProperties = {
  width: '100%',
  height: 'auto',
  display: 'block',
  borderTopLeftRadius: '20px',
  borderTopRightRadius: '20px',
};

const modalInfoStyle: React.CSSProperties = {
  padding: '2rem',
};

const modalCategoryBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '8px 16px',
  backgroundColor: '#f0f0f0',
  borderRadius: '20px',
  fontSize: '14px',
  fontWeight: '600',
  color: '#333',
  marginBottom: '1rem',
};

const modalTitleStyle: React.CSSProperties = {
  fontSize: '2rem',
  fontWeight: 'bold',
  color: '#333',
  marginBottom: '1rem',
};

const modalDescriptionStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  lineHeight: '1.8',
  marginBottom: '1.5rem',
};

const modalDateStyle: React.CSSProperties = {
  fontSize: '0.95rem',
  color: '#999',
};

export default InspirationPage;
