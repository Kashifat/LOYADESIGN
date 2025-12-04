import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';

interface Admin {
  id_admin: number;
  nom: string;
  prenom: string;
  email: string;
  date_creation?: string;
  role?: string;
}

const AdminAdministrateurs: React.FC = () => {
  const navigate = useNavigate();
  const [admins, setAdmins] = useState<Admin[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState<Admin | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [createForm, setCreateForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
  });
  const [editForm, setEditForm] = useState<Partial<Admin>>({});

  useEffect(() => {
    loadAdmins();
  }, []);

  const loadAdmins = async () => {
    try {
      const data = await authService.getAdmins();
      setAdmins(data);
    } catch (err) {
      console.error('Erreur chargement admins:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await authService.creerAdmin(createForm);
      alert('Administrateur créé avec succès');
      setShowCreateModal(false);
      setCreateForm({ nom: '', prenom: '', email: '', mot_de_passe: '' });
      loadAdmins();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la création');
    }
  };

  const handleEdit = (admin: Admin) => {
    setSelectedAdmin(admin);
    setEditForm({
      nom: admin.nom,
      prenom: admin.prenom,
      email: admin.email,
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedAdmin) return;
    try {
      await authService.modifierAdmin(selectedAdmin.id_admin, editForm);
      alert('Administrateur modifié avec succès');
      setShowEditModal(false);
      loadAdmins();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la modification');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer cet administrateur ?')) return;
    try {
      await authService.supprimerAdmin(id);
      alert('Administrateur supprimé');
      loadAdmins();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  const filteredAdmins = admins.filter(admin =>
    admin.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
    admin.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  if (loading) return <div style={centerStyle}>Chargement...</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <button onClick={() => navigate('/admin')} style={backButtonStyle}>
            ← Retour au dashboard
          </button>
          <h1 style={{ fontSize: '2.5rem', marginTop: '1rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            🔐 Gestion des Administrateurs
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>{admins.length} administrateur(s) enregistré(s)</p>
        </div>
        <button onClick={() => setShowCreateModal(true)} style={createButtonStyle}>
          ➕ Créer un administrateur
        </button>
      </div>

      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher par nom, prénom ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
      </div>

      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Nom</th>
              <th style={thStyle}>Prénom</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Date création</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredAdmins.map((admin) => (
              <tr key={admin.id_admin} style={trStyle}>
                <td style={tdStyle}>{admin.id_admin}</td>
                <td style={tdStyle}><strong>{admin.nom}</strong></td>
                <td style={tdStyle}>{admin.prenom}</td>
                <td style={tdStyle}>{admin.email}</td>
                <td style={tdStyle}>
                  {admin.date_creation ? new Date(admin.date_creation).toLocaleDateString() : '-'}
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleEdit(admin)} style={editButtonStyle}>
                    ✏️ Modifier
                  </button>
                  <button onClick={() => handleDelete(admin.id_admin)} style={deleteButtonStyle}>
                    🗑️ Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal création */}
      {showCreateModal && (
        <div style={modalOverlayStyle} onClick={() => setShowCreateModal(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '25px', color: '#667eea' }}>Créer un nouvel administrateur</h2>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Nom *</label>
              <input
                type="text"
                value={createForm.nom}
                onChange={(e) => setCreateForm({ ...createForm, nom: e.target.value })}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Prénom *</label>
              <input
                type="text"
                value={createForm.prenom}
                onChange={(e) => setCreateForm({ ...createForm, prenom: e.target.value })}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Email *</label>
              <input
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm({ ...createForm, email: e.target.value })}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Mot de passe *</label>
              <input
                type="password"
                value={createForm.mot_de_passe}
                onChange={(e) => setCreateForm({ ...createForm, mot_de_passe: e.target.value })}
                style={inputStyle}
                required
              />
            </div>
            <div style={modalButtonsStyle}>
              <button onClick={() => setShowCreateModal(false)} style={cancelButtonStyle}>
                Annuler
              </button>
              <button onClick={handleCreate} style={saveButtonStyle}>
                ➕ Créer
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal édition */}
      {showEditModal && (
        <div style={modalOverlayStyle} onClick={() => setShowEditModal(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <h2 style={{ marginBottom: '25px', color: '#667eea' }}>Modifier l'administrateur</h2>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Nom</label>
              <input
                type="text"
                value={editForm.nom || ''}
                onChange={(e) => setEditForm({ ...editForm, nom: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Prénom</label>
              <input
                type="text"
                value={editForm.prenom || ''}
                onChange={(e) => setEditForm({ ...editForm, prenom: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label style={labelStyle}>Email</label>
              <input
                type="email"
                value={editForm.email || ''}
                onChange={(e) => setEditForm({ ...editForm, email: e.target.value })}
                style={inputStyle}
              />
            </div>
            <div style={modalButtonsStyle}>
              <button onClick={() => setShowEditModal(false)} style={cancelButtonStyle}>
                Annuler
              </button>
              <button onClick={handleSaveEdit} style={saveButtonStyle}>
                💾 Sauvegarder
              </button>
            </div>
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

const createButtonStyle: React.CSSProperties = {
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
};

const searchInputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px 16px',
  fontSize: '16px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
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

const editButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#667eea',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  marginRight: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

const deleteButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

const centerStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '3rem',
  fontSize: '1.2rem',
};

const modalOverlayStyle: React.CSSProperties = {
  position: 'fixed',
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: 'rgba(0,0,0,0.7)',
  display: 'flex',
  justifyContent: 'center',
  alignItems: 'center',
  zIndex: 1000,
};

const modalContentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2.5rem',
  borderRadius: '20px',
  maxWidth: '600px',
  width: '90%',
  maxHeight: '90vh',
  overflowY: 'auto',
};

const formGroupStyle: React.CSSProperties = {
  marginBottom: '20px',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  marginBottom: '8px',
  fontWeight: '600',
  color: '#333',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '2px solid #e0e0e0',
  borderRadius: '8px',
  fontSize: '16px',
};

const modalButtonsStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'flex-end',
  gap: '12px',
  marginTop: '30px',
};

const cancelButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

const saveButtonStyle: React.CSSProperties = {
  padding: '10px 20px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  cursor: 'pointer',
  fontWeight: '600',
};

export default AdminAdministrateurs;
