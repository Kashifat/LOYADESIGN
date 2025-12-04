import React, { useEffect, useState } from 'react';
import { authService } from '../../services/authService';
import { Client } from '../../types';

const AdminClients: React.FC = () => {
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editForm, setEditForm] = useState<Partial<Client>>({});
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'nom' | 'email' | 'date'>('nom');

  useEffect(() => {
    loadClients();
  }, []);

  const loadClients = async () => {
    try {
      const data = await authService.getClients();
      setClients(data);
    } catch (err) {
      console.error('Erreur chargement clients:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (client: Client) => {
    setSelectedClient(client);
    setEditForm({
      nom: client.nom,
      prenom: client.prenom,
      email: client.email,
      telephone: client.telephone,
      adresse: client.adresse,
    });
    setShowEditModal(true);
  };

  const handleSaveEdit = async () => {
    if (!selectedClient) return;
    try {
      await authService.modifierClient(selectedClient.id_client, editForm);
      alert('Client modifié avec succès');
      setShowEditModal(false);
      loadClients();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la modification');
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce client ?')) return;
    try {
      await authService.supprimerClient(id);
      alert('Client supprimé');
      loadClients();
    } catch (err: any) {
      alert(err.message || 'Erreur lors de la suppression');
    }
  };

  const filteredClients = clients
    .filter(client => 
      client.nom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.prenom.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.email.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'nom') return a.nom.localeCompare(b.nom);
      if (sortBy === 'email') return a.email.localeCompare(b.email);
      if (sortBy === 'date') {
        const dateA = new Date(a.date_creation || 0).getTime();
        const dateB = new Date(b.date_creation || 0).getTime();
        return dateB - dateA;
      }
      return 0;
    });

  if (loading) return <div style={centerStyle}>Chargement...</div>;

  return (
    <div style={containerStyle}>
      <h1>Gestion des Clients</h1>
      <p style={subtitleStyle}>{clients.length} client(s) enregistré(s)</p>

      <div style={filterBarStyle}>
        <input
          type="text"
          placeholder="🔍 Rechercher par nom, prénom ou email..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={searchInputStyle}
        />
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value as any)} style={selectStyle}>
          <option value="nom">Trier par Nom</option>
          <option value="email">Trier par Email</option>
          <option value="date">Trier par Date</option>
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
              <th style={thStyle}>Téléphone</th>
              <th style={thStyle}>Date création</th>
              <th style={thStyle}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {filteredClients.map((client) => (
              <tr key={client.id_client}>
                <td style={tdStyle}><strong>#{client.id_client}</strong></td>
                <td style={tdStyle}>{client.nom}</td>
                <td style={tdStyle}>{client.prenom}</td>
                <td style={tdStyle}>{client.email}</td>
                <td style={tdStyle}>{client.telephone || '-'}</td>
                <td style={tdStyle}>
                  {new Date(client.date_creation || '').toLocaleDateString()}
                </td>
                <td style={tdStyle}>
                  <button onClick={() => handleEdit(client)} style={editButtonStyle}>
                    ✏️ Modifier
                  </button>
                  <button onClick={() => handleDelete(client.id_client)} style={deleteButtonStyle}>
                    🗑️ Supprimer
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Modal d'édition */}
      {showEditModal && (
        <div style={modalOverlayStyle} onClick={() => setShowEditModal(false)}>
          <div style={modalContentStyle} onClick={(e) => e.stopPropagation()}>
            <h2>Modifier Client</h2>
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
              <label>Téléphone</label>
              <input
                type="text"
                value={editForm.telephone || ''}
                onChange={(e) => setEditForm({...editForm, telephone: e.target.value})}
                style={inputStyle}
              />
            </div>
            <div style={formGroupStyle}>
              <label>Adresse</label>
              <textarea
                value={editForm.adresse || ''}
                onChange={(e) => setEditForm({...editForm, adresse: e.target.value})}
                style={{...inputStyle, minHeight: '80px'}}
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
  backgroundColor: '#667eea',
  color: 'white',
  padding: '15px',
  textAlign: 'left',
  fontWeight: 'bold',
};

const tdStyle: React.CSSProperties = {
  padding: '15px',
  borderBottom: '1px solid #e0e0e0',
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

export default AdminClients;
