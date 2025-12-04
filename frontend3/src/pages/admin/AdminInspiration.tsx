import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';

interface InspirationImage {
  id: number;
  titre: string;
  description: string;
  image_url: string;
  categorie: 'interieur' | 'exterieur' | 'meuble';
  date_ajout: string;
}

const AdminInspiration: React.FC = () => {
  const navigate = useNavigate();
  
  // Images par défaut
  const defaultImages: InspirationImage[] = [
    {
      id: 1,
      titre: 'Salon Moderne Minimaliste',
      description: 'Un espace de vie épuré avec des lignes épurées et une palette de couleurs neutres.',
      image_url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800',
      categorie: 'interieur',
      date_ajout: '2025-11-15',
    },
  ];
  
  // Charger les images depuis localStorage ou utiliser les images par défaut
  const [images, setImages] = useState<InspirationImage[]>(() => {
    const savedImages = localStorage.getItem('inspiration_images');
    return savedImages ? JSON.parse(savedImages) : defaultImages;
  });
  
  const [showModal, setShowModal] = useState(false);
  const [editingImage, setEditingImage] = useState<InspirationImage | null>(null);
  const [formData, setFormData] = useState({
    titre: '',
    description: '',
    image_url: '',
    categorie: 'interieur' as 'interieur' | 'exterieur' | 'meuble',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategorie, setFilterCategorie] = useState<'tous' | 'interieur' | 'exterieur' | 'meuble'>('tous');

  // Sauvegarder les images dans localStorage à chaque modification
  useEffect(() => {
    localStorage.setItem('inspiration_images', JSON.stringify(images));
  }, [images]);

  const openModal = (image?: InspirationImage) => {
    if (image) {
      setEditingImage(image);
      setFormData({
        titre: image.titre,
        description: image.description,
        image_url: image.image_url,
        categorie: image.categorie,
      });
    } else {
      setEditingImage(null);
      setFormData({
        titre: '',
        description: '',
        image_url: '',
        categorie: 'interieur',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingImage(null);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingImage) {
      setImages(images.map(img =>
        img.id === editingImage.id
          ? { ...img, ...formData }
          : img
      ));
      alert('Image modifiée avec succès');
    } else {
      const newImage: InspirationImage = {
        id: Math.max(...images.map(i => i.id)) + 1,
        ...formData,
        date_ajout: new Date().toISOString().split('T')[0],
      };
      setImages([...images, newImage]);
      alert('Image ajoutée avec succès');
    }
    closeModal();
  };

  const handleDelete = (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cette image ?')) return;
    setImages(images.filter(img => img.id !== id));
    alert('Image supprimée');
  };

  const filteredImages = images.filter(img => {
    const matchesSearch = img.titre.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         img.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategorie = filterCategorie === 'tous' || img.categorie === filterCategorie;
    return matchesSearch && matchesCategorie;
  });

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <button onClick={() => navigate('/admin')} style={backButtonStyle}>
            ← Retour au dashboard
          </button>
          <h1 style={{ fontSize: '2.5rem', marginTop: '1rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            ✨ Gestion des Images d'Inspiration
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>{images.length} image(s) dans la galerie</p>
        </div>
        <button onClick={() => openModal()} style={addButtonStyle}>
          ➕ Ajouter une image
        </button>
      </div>

      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher par titre ou description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
        <select value={filterCategorie} onChange={(e) => setFilterCategorie(e.target.value as any)} style={selectStyle}>
          <option value="tous">Toutes les catégories</option>
          <option value="interieur">🏠 Intérieur</option>
          <option value="exterieur">🌳 Extérieur</option>
          <option value="meuble">🪑 Meubles</option>
        </select>
      </div>

      <div style={gridStyle}>
        {filteredImages.map((image) => (
          <div key={image.id} style={cardStyle}>
            <div style={imageContainerStyle}>
              <img
                src={image.image_url}
                alt={image.titre}
                style={imageStyle}
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+non+disponible';
                }}
              />
              <div style={categoryBadgeStyle}>
                {image.categorie === 'interieur' && '🏠 Intérieur'}
                {image.categorie === 'exterieur' && '🌳 Extérieur'}
                {image.categorie === 'meuble' && '🪑 Meuble'}
              </div>
            </div>
            <div style={contentStyle}>
              <h3 style={imageTitleStyle}>{image.titre}</h3>
              <p style={descriptionStyle}>{image.description}</p>
              <div style={footerStyle}>
                <span style={dateStyle}>📅 {new Date(image.date_ajout).toLocaleDateString('fr-CA')}</span>
              </div>
              <div style={actionsStyle}>
                <button onClick={() => openModal(image)} style={editBtnStyle}>
                  ✏️ Modifier
                </button>
                <button onClick={() => handleDelete(image.id)} style={deleteBtnStyle}>
                  🗑️ Supprimer
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredImages.length === 0 && (
        <div style={emptyStateStyle}>
          <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🔍</div>
          <p style={{ fontSize: '1.2rem', color: '#666' }}>Aucune image trouvée</p>
        </div>
      )}

      {/* Modal d'ajout/édition */}
      {showModal && (
        <div style={modalOverlayStyle} onClick={closeModal}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <h2>{editingImage ? 'Modifier l\'image' : 'Ajouter une image'}</h2>
              <button onClick={closeModal} style={closeButtonStyle}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={modalBodyStyle}>
              <div style={formGroupStyle}>
                <label style={labelStyle}>Titre *</label>
                <input
                  type="text"
                  value={formData.titre}
                  onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Description *</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  required
                  rows={4}
                  style={{ ...inputStyle, resize: 'vertical' }}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>URL de l'image *</label>
                <input
                  type="url"
                  value={formData.image_url}
                  onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                  required
                  style={inputStyle}
                  placeholder="https://..."
                />
                {formData.image_url && (
                  <div style={{ marginTop: '10px', textAlign: 'center' }}>
                    <img
                      src={formData.image_url}
                      alt="Aperçu"
                      style={{ maxWidth: '100%', maxHeight: '200px', borderRadius: '8px' }}
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=Image+invalide';
                      }}
                    />
                  </div>
                )}
              </div>

              <div style={formGroupStyle}>
                <label style={labelStyle}>Catégorie *</label>
                <select
                  value={formData.categorie}
                  onChange={(e) => setFormData({ ...formData, categorie: e.target.value as any })}
                  required
                  style={inputStyle}
                >
                  <option value="interieur">🏠 Intérieur</option>
                  <option value="exterieur">🌳 Extérieur</option>
                  <option value="meuble">🪑 Meuble</option>
                </select>
              </div>

              <div style={modalFooterStyle}>
                <button type="button" onClick={closeModal} style={cancelBtnStyle}>
                  Annuler
                </button>
                <button type="submit" style={saveBtnStyle}>
                  {editingImage ? '💾 Modifier' : '➕ Ajouter'}
                </button>
              </div>
            </form>
          </div>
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
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  marginBottom: '2rem',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'flex-end',
};

const backButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  cursor: 'pointer',
  fontSize: '1rem',
  fontWeight: '600',
};

const addButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const filterBarStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '15px',
  boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
  marginBottom: '2rem',
  display: 'flex',
  gap: '15px',
};

const searchInputStyle: React.CSSProperties = {
  flex: 1,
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

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
  gap: '1.5rem',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '16px',
  overflow: 'hidden',
  boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
  transition: 'transform 0.3s',
};

const imageContainerStyle: React.CSSProperties = {
  position: 'relative',
  width: '100%',
  height: '250px',
  overflow: 'hidden',
};

const imageStyle: React.CSSProperties = {
  width: '100%',
  height: '100%',
  objectFit: 'cover',
};

const categoryBadgeStyle: React.CSSProperties = {
  position: 'absolute',
  top: '12px',
  left: '12px',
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
  fontSize: '1.2rem',
  fontWeight: 'bold',
  color: '#333',
  marginBottom: '0.8rem',
};

const descriptionStyle: React.CSSProperties = {
  fontSize: '0.9rem',
  color: '#666',
  lineHeight: '1.5',
  marginBottom: '1rem',
  display: '-webkit-box',
  WebkitLineClamp: 3,
  WebkitBoxOrient: 'vertical',
  overflow: 'hidden',
};

const footerStyle: React.CSSProperties = {
  marginBottom: '1rem',
  paddingTop: '0.8rem',
  borderTop: '1px solid #f0f0f0',
};

const dateStyle: React.CSSProperties = {
  fontSize: '0.85rem',
  color: '#999',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
};

const editBtnStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  backgroundColor: '#667eea',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

const deleteBtnStyle: React.CSSProperties = {
  flex: 1,
  padding: '10px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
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
  backgroundColor: 'rgba(0, 0, 0, 0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '20px',
  width: '90%',
  maxWidth: '700px',
  maxHeight: '90vh',
  overflow: 'auto',
};

const modalHeaderStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '1.5rem 2rem',
  borderBottom: '2px solid #e9ecef',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  borderTopLeftRadius: '20px',
  borderTopRightRadius: '20px',
};

const closeButtonStyle: React.CSSProperties = {
  background: 'transparent',
  border: 'none',
  fontSize: '2rem',
  color: 'white',
  cursor: 'pointer',
  lineHeight: '1',
};

const modalBodyStyle: React.CSSProperties = {
  padding: '2rem',
};

const formGroupStyle: React.CSSProperties = {
  marginBottom: '1.5rem',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '0.5rem',
  fontWeight: '600',
  color: '#333',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '10px 12px',
  fontSize: '1rem',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
};

const modalFooterStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '1rem',
  paddingTop: '1rem',
  borderTop: '2px solid #e9ecef',
};

const cancelBtnStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

const saveBtnStyle: React.CSSProperties = {
  padding: '10px 20px',
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

export default AdminInspiration;
