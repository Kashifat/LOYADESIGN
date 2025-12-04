import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { catalogueService } from '../../services/catalogueService';
import { Produit, Categorie } from '../../types';

const AdminProduits: React.FC = () => {
  const navigate = useNavigate();
  const [produits, setProduits] = useState<Produit[]>([]);
  const [categories, setCategories] = useState<Categorie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editingProduit, setEditingProduit] = useState<Produit | null>(null);
  const [formData, setFormData] = useState({
    nom: '',
    description: '',
    prix: 0,
    stock: 0,
    id_categorie: 0,
    unite: 'unité',
    image_url: '',
  });
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategorie, setFilterCategorie] = useState<number | 'tous'>('tous');
  const [filterStock, setFilterStock] = useState<'tous' | 'faible' | 'moyen' | 'bon'>('tous');

  useEffect(() => {
    chargerDonnees();
  }, []);

  const chargerDonnees = async () => {
    try {
      setLoading(true);
      const [produitsData, categoriesData] = await Promise.all([
        catalogueService.getProduits(),
        catalogueService.getCategories()
      ]);
      setProduits(produitsData);
      setCategories(categoriesData);
      setError('');
    } catch (err: any) {
      setError('Erreur lors du chargement des données');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const openModal = (produit?: Produit) => {
    if (produit) {
      setEditingProduit(produit);
      setFormData({
        nom: produit.nom,
        description: produit.description || '',
        prix: produit.prix,
        stock: produit.stock,
        id_categorie: produit.id_categorie,
        unite: produit.unite || 'unité',
        image_url: produit.image_url || '',
      });
    } else {
      setEditingProduit(null);
      setFormData({
        nom: '',
        description: '',
        prix: 0,
        stock: 0,
        id_categorie: categories[0]?.id_categorie || 0,
        unite: 'unité',
        image_url: '',
      });
    }
    setShowModal(true);
  };

  const closeModal = () => {
    setShowModal(false);
    setEditingProduit(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      if (editingProduit) {
        await catalogueService.modifierProduit(editingProduit.id_produit, formData);
      } else {
        await catalogueService.ajouterProduit(formData);
      }
      closeModal();
      chargerDonnees();
    } catch (err: any) {
      setError(err.message || 'Erreur lors de l\'enregistrement');
    }
  };

  const supprimerProduit = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce produit ?')) {
      return;
    }

    try {
      await catalogueService.supprimerProduit(id);
      chargerDonnees();
    } catch (err: any) {
      setError('Erreur lors de la suppression');
    }
  };

  const getCategorieNom = (idCategorie: number) => {
    const categorie = categories.find(c => c.id_categorie === idCategorie);
    return categorie?.nom || 'Sans catégorie';
  };

  const filteredProduits = produits
    .filter(p => {
      const matchesSearch = p.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (p.description || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesCategorie = filterCategorie === 'tous' || p.id_categorie === filterCategorie;
      const matchesStock = filterStock === 'tous' ||
                          (filterStock === 'faible' && p.stock <= 10) ||
                          (filterStock === 'moyen' && p.stock > 10 && p.stock <= 50) ||
                          (filterStock === 'bon' && p.stock > 50);
      return matchesSearch && matchesCategorie && matchesStock;
    });

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Chargement des produits...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <button onClick={() => navigate('/admin')} style={backButtonStyle}>
            ← Retour au dashboard
          </button>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', marginTop: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🛋️ Gestion des Produits et Matériaux
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>
            {produits.length} produit(s) au total
          </p>
        </div>
        <button onClick={() => openModal()} style={addButtonStyle}>
          ➕ Ajouter un produit
        </button>
      </div>

      {error && (
        <div style={errorStyle}>
          ⚠️ {error}
        </div>
      )}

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
          {categories.map(cat => (
            <option key={cat.id_categorie} value={cat.id_categorie}>{cat.nom}</option>
          ))}
        </select>
        <select value={filterStock} onChange={(e) => setFilterStock(e.target.value as any)} style={selectStyle}>
          <option value="tous">Tous les stocks</option>
          <option value="faible">Stock faible (≤ 10)</option>
          <option value="moyen">Stock moyen (11-50)</option>
          <option value="bon">Stock bon (&gt; 50)</option>
        </select>
      </div>

      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>Image</th>
              <th style={thStyle}>Nom</th>
              <th style={thStyle}>Catégorie</th>
              <th style={thStyle}>Prix</th>
              <th style={thStyle}>Stock</th>
              <th style={thStyle}>Unité</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredProduits.map((produit) => (
              <tr key={produit.id_produit} style={trStyle}>
                <td style={tdStyle}>
                  {produit.image_url ? (
                    <img src={produit.image_url} alt={produit.nom} style={imageStyle} />
                  ) : (
                    <div style={noImageStyle}>📦</div>
                  )}
                </td>
                <td style={tdStyle}>
                  <strong>{produit.nom}</strong>
                  {produit.description && (
                    <div style={{ fontSize: '0.85rem', color: '#666', marginTop: '0.25rem' }}>
                      {produit.description.substring(0, 50)}...
                    </div>
                  )}
                </td>
                <td style={tdStyle}>
                  <span style={categorieBadgeStyle}>
                    {getCategorieNom(produit.id_categorie)}
                  </span>
                </td>
                <td style={tdStyle}>
                  <strong style={{ color: '#667eea' }}>{produit.prix} $</strong>
                </td>
                <td style={tdStyle}>
                  <span style={{
                    ...stockBadgeStyle,
                    backgroundColor: produit.stock > 10 ? '#d4edda' : produit.stock > 0 ? '#fff3cd' : '#f8d7da',
                    color: produit.stock > 10 ? '#155724' : produit.stock > 0 ? '#856404' : '#721c24',
                  }}>
                    {produit.stock}
                  </span>
                </td>
                <td style={tdStyle}>{produit.unite}</td>
                <td style={tdStyle}>
                  <div style={actionButtonsStyle}>
                    <button onClick={() => openModal(produit)} style={editBtnStyle}>
                      ✏️
                    </button>
                    <button onClick={() => supprimerProduit(produit.id_produit)} style={deleteBtnStyle}>
                      🗑️
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal d'ajout/édition */}
      {showModal && (
        <div style={modalOverlayStyle} onClick={closeModal}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <div style={modalHeaderStyle}>
              <h2>{editingProduit ? 'Modifier le produit' : 'Ajouter un produit'}</h2>
              <button onClick={closeModal} style={closeButtonStyle}>×</button>
            </div>

            <form onSubmit={handleSubmit} style={modalBodyStyle}>
              <div style={formGridStyle}>
                <div style={formGroupStyle}>
                  <label style={labelStyle}>Nom *</label>
                  <input
                    type="text"
                    value={formData.nom}
                    onChange={(e) => setFormData({ ...formData, nom: e.target.value })}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>Catégorie *</label>
                  <select
                    value={formData.id_categorie}
                    onChange={(e) => setFormData({ ...formData, id_categorie: parseInt(e.target.value) })}
                    required
                    style={inputStyle}
                  >
                    {categories.map(cat => (
                      <option key={cat.id_categorie} value={cat.id_categorie}>
                        {cat.nom}
                      </option>
                    ))}
                  </select>
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>Prix (CAD) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.prix}
                    onChange={(e) => setFormData({ ...formData, prix: parseFloat(e.target.value) })}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>Stock *</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: parseInt(e.target.value) })}
                    required
                    style={inputStyle}
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>Unité *</label>
                  <input
                    type="text"
                    value={formData.unite}
                    onChange={(e) => setFormData({ ...formData, unite: e.target.value })}
                    required
                    style={inputStyle}
                    placeholder="unité, m², kg..."
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={labelStyle}>URL de l'image</label>
                  <input
                    type="url"
                    value={formData.image_url}
                    onChange={(e) => setFormData({ ...formData, image_url: e.target.value })}
                    style={inputStyle}
                    placeholder="https://..."
                  />
                </div>

                <div style={{ ...formGroupStyle, gridColumn: '1 / -1' }}>
                  <label style={labelStyle}>Description</label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={4}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>
              </div>

              <div style={modalFooterStyle}>
                <button type="button" onClick={closeModal} style={cancelBtnStyle}>
                  Annuler
                </button>
                <button type="submit" style={saveBtnStyle}>
                  {editingProduit ? '💾 Modifier' : '➕ Ajouter'}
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

const tableContainerStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  overflowX: 'auto',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
};

const thStyle: React.CSSProperties = {
  backgroundColor: '#667eea',
  color: 'white',
  padding: '1rem',
  textAlign: 'left',
  fontWeight: '600',
  fontSize: '0.95rem',
};

const trStyle: React.CSSProperties = {
  borderBottom: '1px solid #e9ecef',
};

const tdStyle: React.CSSProperties = {
  padding: '1rem',
  verticalAlign: 'middle',
};

const imageStyle: React.CSSProperties = {
  width: '60px',
  height: '60px',
  objectFit: 'cover',
  borderRadius: '8px',
};

const noImageStyle: React.CSSProperties = {
  width: '60px',
  height: '60px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  backgroundColor: '#f8f9fa',
  borderRadius: '8px',
  fontSize: '1.5rem',
};

const categorieBadgeStyle: React.CSSProperties = {
  padding: '4px 12px',
  backgroundColor: '#e7f3ff',
  color: '#0066cc',
  borderRadius: '15px',
  fontSize: '0.85rem',
  fontWeight: '600',
};

const stockBadgeStyle: React.CSSProperties = {
  padding: '4px 12px',
  borderRadius: '15px',
  fontSize: '0.85rem',
  fontWeight: '600',
};

const actionButtonsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '0.5rem',
};

const editBtnStyle: React.CSSProperties = {
  padding: '8px 12px',
  backgroundColor: '#667eea',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '1rem',
};

const deleteBtnStyle: React.CSSProperties = {
  padding: '8px 12px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontSize: '1rem',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee',
  color: '#c33',
  padding: '1rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  border: '2px solid #fcc',
};

const filterBarStyle: React.CSSProperties = {
  display: 'flex',
  gap: '15px',
  marginBottom: '25px',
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
  maxWidth: '800px',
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

const formGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const formGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const labelStyle: React.CSSProperties = {
  marginBottom: '0.5rem',
  fontWeight: '600',
  color: '#333',
};

const inputStyle: React.CSSProperties = {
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

export default AdminProduits;
