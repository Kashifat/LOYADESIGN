import React, { useEffect, useState } from 'react';
import { authService } from '../../services/authService';

interface Conseiller {
  id_conseiller: number;
  nom: string;
  prenom: string;
  email: string;
  specialite?: string;
  telephone?: string;
  actif?: number;
  date_creation?: string;
}

const AdminConseillers: React.FC = () => {
  const [conseillers, setConseillers] = useState<Conseiller[]>([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedConseiller, setSelectedConseiller] = useState<Conseiller | null>(null);
  const [createForm, setCreateForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    mot_de_passe: '',
    specialite: '',
    telephone: '',
  });
  const [editForm, setEditForm] = useState<Partial<Conseiller>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [filterActif, setFilterActif] = useState<'tous' | 'actif' | 'inactif'>('tous');

  useEffect(() => {
    loadConseillers();
  }, []);

  const loadConseillers = async () => {
    try {
      const data = await authService.getConseilleurs();
      setConseillers(data);
    } catch (err) {
      console.error('Erreur chargement conseillers:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async () => {
    try {
      await authService.creerConseiller(createForm);
      alert('Conseiller créé avec succès');
      setShowCreateModal(false);
      setCreateForm({ nom: '', prenom: '', email: '', mot_de_passe: '', specialite: '', telephone: '' });
      loadConseillers();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la création');
    }
  };

  const handleEdit = (conseiller: Conseiller) => {
    setSelectedConseiller(conseiller);
    setEditForm({
      nom: conseiller.nom,
      prenom: conseiller.prenom,
      email: conseiller.email,
      specialite: conseiller.specialite,
      telephone: conseiller.telephone,
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedConseiller) return;
    try {
      await authService.modifierConseiller(selectedConseiller.id_conseiller, editForm);
      alert('Conseiller modifié avec succès');
      setShowEditModal(false);
      loadConseillers();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la modification');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce conseiller ?')) return;
    try {
      await authService.supprimerConseiller(id);
      alert('Conseiller supprimé');
      loadConseillers();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  const filteredConseillers = conseillers
    .filter(c => {
      const matchesSearch = c.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           c.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                           (c.specialite || '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesActif = filterActif === 'tous' ? true :
                          filterActif === 'actif' ? c.actif === 1 :
                          c.actif === 0;
      return matchesSearch && matchesActif;
    });

  if (loading) return <div style={centerStyle}>Chargement...</div>;

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1>Gestion des Conseillers</h1>
        <button onClick={() => setShowCreateModal(true)} style={createButtonStyle}>
          ➕ Créer un conseiller
        </button>
      </div>
      <p style={subtitleStyle}>{conseillers.length} conseiller(s) enregistré(s)</p>

      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher par nom, email ou spécialité..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
        <select value={filterActif} onChange={(e) => setFilterActif(e.target.value as any)} style={selectStyle}>
          <option value="tous">Tous les conseillers</option>
          <option value="actif">Actifs uniquement</option>
          <option value="inactif">Inactifs uniquement</option>
        </select>
      </div>

      <div style={tableContainerStyle}>
        <table style={tableStyle}>
          <thead>
            <tr>
              <th style={thStyle}>ID</th>
              <th style={thStyle}>Nom</th>
              <th style={thStyle}>Prénom</th>
              <th style={thStyle}>Email</th>
              <th style={thStyle}>Spécialité</th>
              <th style={thStyle}>Téléphone</th>
              <th style={thStyle}>Statut</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredConseillers.map((conseiller) => (
              <tr key={conseiller.id_conseiller}>
                <td style={tdStyle}><strong>#{conseiller.id_conseiller}</strong></td>
                <td style={tdStyle}>{conseiller.nom}</td>
                <td style={tdStyle}>{conseiller.prenom}</td>
                <td style={tdStyle}>{conseiller.email}</td>
                <td style={tdStyle}>{conseiller.specialite || '-'}</td>
                <td style={tdStyle}>{conseiller.telephone || '-'}</td>
                <td style={tdStyle}>
                  <span style={conseiller.actif ? activeStatusStyle : inactiveStatusStyle}>
                    {conseiller.actif ? 'Actif' : 'Inactif'}
                  </span>
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleEdit(conseiller)} style={editButtonStyle}>
                    ✏️ Modifier
                  </button>
                  <button onClick={() => handleDelete(conseiller.id_conseiller)} style={deleteButtonStyle}>
                    🗑️ Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal de création */}
      {showCreateModal && (
        <div style={modalOverlayStyle} onClick={() => setShowCreateModal(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <h2>Créer un Conseiller</h2>
            <div style={formGroupStyle}>
              <label>Nom *</label>
              <input
                type="text"
                value={createForm.nom}
                onChange={(e) => setCreateForm({...createForm, nom: e.target.value})}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label>Prénom *</label>
              <input
                type="text"
                value={createForm.prenom}
                onChange={(e) => setCreateForm({...createForm, prenom: e.target.value})}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label>Email *</label>
              <input
                type="email"
                value={createForm.email}
                onChange={(e) => setCreateForm({...createForm, email: e.target.value})}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label>Mot de passe *</label>
              <input
                type="password"
                value={createForm.mot_de_passe}
                onChange={(e) => setCreateForm({...createForm, mot_de_passe: e.target.value})}
                style={inputStyle}
                required
              />
            </div>
            <div style={formGroupStyle}>
              <label>Spécialité</label>
              <input
                type="text"
                value={createForm.specialite}
                onChange={(e) => setCreateForm({...createForm, specialite: e.target.value})}
                style={inputStyle}
                placeholder="Ex: Design d'intérieur, Décoration"
              />
            </div>
            <div style={formGroupStyle}>
              <label>Téléphone</label>
              <input
                type="tel"
                value={createForm.telephone}
                onChange={(e) => setCreateForm({...createForm, telephone: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={modalActionsStyle}>
              <button onClick={handleCreate} style={saveButtonStyle}>
                Créer
              </button>
              <button onClick={() => setShowCreateModal(false)} style={cancelButtonStyle}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal d'édition */}
      {showEditModal && (
        <div style={modalOverlayStyle} onClick={() => setShowEditModal(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <h2>Modifier Conseiller</h2>
            <div style={formGroupStyle}>
              <label>Nom</label>
              <input
                type="text"
                value={editForm.nom || ''}
                onChange={(e) => setEditForm({...editForm, nom: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label>Prénom</label>
              <input
                type="text"
                value={editForm.prenom || ''}
                onChange={(e) => setEditForm({...editForm, prenom: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label>Email</label>
              <input
                type="email"
                value={editForm.email || ''}
                onChange={(e) => setEditForm({...editForm, email: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label>Spécialité</label>
              <input
                type="text"
                value={editForm.specialite || ''}
                onChange={(e) => setEditForm({...editForm, specialite: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label>Téléphone</label>
              <input
                type="text"
                value={editForm.telephone || ''}
                onChange={(e) => setEditForm({...editForm, telephone: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={modalActionsStyle}>
              <button onClick={handleSaveEdit} style={saveButtonStyle}>
                Enregistrer
              </button>
              <button onClick={() => setShowEditModal(false)} style={cancelButtonStyle}>
                Annuler
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  padding: '40px',
  maxWidth: '1400px',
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
  marginBottom: '10px',
};

const createButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const subtitleStyle: React.CSSProperties = {
  color: '#666',
  marginBottom: '30px',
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

const tableContainerStyle: React.CSSProperties = {
  backgroundColor: 'white',
  borderRadius: '12px',
  padding: '20px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  overflowX: 'auto',
};

const tableStyle: React.CSSProperties = {
  width: '100%',
  borderCollapse: 'collapse',
};

const thStyle: React.CSSProperties = {
  backgroundColor: '#764ba2',
  color: 'white',
  padding: '15px',
  textAlign: 'left',
  fontWeight: 'bold',
};

const tdStyle: React.CSSProperties = {
  padding: '15px',
  borderBottom: '1px solid #e0e0e0',
};

const activeStatusStyle: React.CSSProperties = {
  padding: '5px 10px',
  backgroundColor: '#d4edda',
  color: '#155724',
  borderRadius: '12px',
  fontSize: '14px',
  fontWeight: 'bold',
};

const inactiveStatusStyle: React.CSSProperties = {
  padding: '5px 10px',
  backgroundColor: '#f8d7da',
  color: '#721c24',
  borderRadius: '12px',
  fontSize: '14px',
  fontWeight: 'bold',
};

const editButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#4facfe',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  marginRight: '8px',
  cursor: 'pointer',
};

const deleteButtonStyle: React.CSSProperties = {
  padding: '8px 16px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  cursor: 'pointer',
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
  padding: '40px',
  borderRadius: '12px',
  maxWidth: '600px',
  width: '90%',
  maxHeight: '90vh',
  overflowY: 'auto',
};

const formGroupStyle: React.CSSProperties = {
  marginBottom: '20px',
};

const inputStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  border: '1px solid #ddd',
  borderRadius: '6px',
  fontSize: '16px',
  marginTop: '5px',
};

const modalActionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '15px',
  marginTop: '30px',
};

const saveButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px',
  backgroundColor: '#28a745',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

const cancelButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '6px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

export default AdminConseillers;
