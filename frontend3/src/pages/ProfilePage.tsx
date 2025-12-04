import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { authService } from '../services/authService';
import { Client, Conseiller, Admin } from '../types';

const ProfilePage: React.FC = () => {
  const { user, userType, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    nom: (user as any)?.nom || '',
    prenom: (user as any)?.prenom || '',
    email: (user as any)?.email || '',
    telephone: (user as any)?.telephone || '',
    adresse: (user as any)?.adresse || '',
    specialite: (user as any)?.specialite || '',
    mot_de_passe: '',
    confirmer_mot_de_passe: '',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  React.useEffect(() => {
    if (!isAuthenticated) {
      navigate('/connexion');
    }
  }, [isAuthenticated, navigate]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    // Validation mot de passe
    if (formData.mot_de_passe && formData.mot_de_passe !== formData.confirmer_mot_de_passe) {
      setError('Les mots de passe ne correspondent pas');
      return;
    }

    setLoading(true);

    try {
      const updateData: any = {
        nom: formData.nom,
        prenom: formData.prenom,
        email: formData.email,
      };

      // Ajouter les champs spécifiques selon le type
      if (userType === 'client') {
        updateData.telephone = formData.telephone;
        updateData.adresse = formData.adresse;
        if (formData.mot_de_passe) {
          updateData.mot_de_passe = formData.mot_de_passe;
        }
        await authService.modifierClient((user as Client).id_client, updateData);
      } else if (userType === 'conseiller') {
        updateData.telephone = formData.telephone;
        updateData.specialite = formData.specialite;
        if (formData.mot_de_passe) {
          updateData.mot_de_passe = formData.mot_de_passe;
        }
        await authService.modifierConseiller((user as Conseiller).id_conseiller, updateData);
      } else if (userType === 'admin') {
        if (formData.mot_de_passe) {
          updateData.mot_de_passe = formData.mot_de_passe;
        }
        // TODO: Ajouter la fonction modifierAdmin dans authService
        setError('Modification admin pas encore implémentée');
        setLoading(false);
        return;
      }

      setSuccess('Profil mis à jour avec succès !');
      setIsEditing(false);
      
      // Recharger la page après 2 secondes pour mettre à jour les données
      setTimeout(() => {
        window.location.reload();
      }, 2000);
    } catch (err: any) {
      setError(err.message || 'Erreur lors de la mise à jour du profil');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/connexion');
  };

  const getUserIcon = () => {
    if (userType === 'admin') return '🔐';
    if (userType === 'conseiller') return '👨‍💼';
    return '👤';
  };

  const getUserTitle = () => {
    if (userType === 'admin') return 'Administrateur';
    if (userType === 'conseiller') return 'Conseiller';
    return 'Client';
  };

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '2.5rem' }}>{getUserIcon()}</span>
            Mon Profil
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>{getUserTitle()}</p>
        </div>
        <button onClick={handleLogout} style={logoutButtonStyle}>
          🚪 Déconnexion
        </button>
      </div>

      <div style={contentStyle}>
        {error && <div style={errorStyle}>⚠️ {error}</div>}
        {success && <div style={successStyle}>✅ {success}</div>}

        {!isEditing ? (
          // MODE AFFICHAGE
          <div style={displayModeStyle}>
            <div style={infoSectionStyle}>
              <h2 style={{ marginBottom: '1.5rem', color: '#667eea' }}>Informations personnelles</h2>
              
              <div style={infoGridStyle}>
                <div style={infoItemStyle}>
                  <label style={labelStyle}>Prénom</label>
                  <div style={valueStyle}>{formData.prenom}</div>
                </div>

                <div style={infoItemStyle}>
                  <label style={labelStyle}>Nom</label>
                  <div style={valueStyle}>{formData.nom}</div>
                </div>

                <div style={infoItemStyle}>
                  <label style={labelStyle}>Email</label>
                  <div style={valueStyle}>{formData.email}</div>
                </div>

                {(userType === 'client' || userType === 'conseiller') && (
                  <div style={infoItemStyle}>
                    <label style={labelStyle}>Téléphone</label>
                    <div style={valueStyle}>{formData.telephone || 'Non renseigné'}</div>
                  </div>
                )}

                {userType === 'client' && (
                  <div style={{ ...infoItemStyle, gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Adresse</label>
                    <div style={valueStyle}>{formData.adresse || 'Non renseignée'}</div>
                  </div>
                )}

                {userType === 'conseiller' && (
                  <div style={{ ...infoItemStyle, gridColumn: '1 / -1' }}>
                    <label style={labelStyle}>Spécialité</label>
                    <div style={valueStyle}>{formData.specialite || 'Non renseignée'}</div>
                  </div>
                )}
              </div>

              <button onClick={() => setIsEditing(true)} style={editButtonStyle}>
                ✏️ Modifier mes informations
              </button>
            </div>
          </div>
        ) : (
          // MODE ÉDITION
          <form onSubmit={handleSubmit} style={formStyle}>
            <h2 style={{ marginBottom: '1.5rem', color: '#667eea' }}>Modifier mes informations</h2>

            <div style={formGridStyle}>
              <div style={formGroupStyle}>
                <label style={formLabelStyle}>Prénom *</label>
                <input
                  type="text"
                  name="prenom"
                  value={formData.prenom}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={formLabelStyle}>Nom *</label>
                <input
                  type="text"
                  name="nom"
                  value={formData.nom}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              <div style={formGroupStyle}>
                <label style={formLabelStyle}>Email *</label>
                <input
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  style={inputStyle}
                />
              </div>

              {(userType === 'client' || userType === 'conseiller') && (
                <div style={formGroupStyle}>
                  <label style={formLabelStyle}>Téléphone</label>
                  <input
                    type="tel"
                    name="telephone"
                    value={formData.telephone}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              )}

              {userType === 'client' && (
                <div style={{ ...formGroupStyle, gridColumn: '1 / -1' }}>
                  <label style={formLabelStyle}>Adresse</label>
                  <textarea
                    name="adresse"
                    value={formData.adresse}
                    onChange={handleChange}
                    rows={3}
                    style={{ ...inputStyle, resize: 'vertical' }}
                  />
                </div>
              )}

              {userType === 'conseiller' && (
                <div style={{ ...formGroupStyle, gridColumn: '1 / -1' }}>
                  <label style={formLabelStyle}>Spécialité</label>
                  <input
                    type="text"
                    name="specialite"
                    value={formData.specialite}
                    onChange={handleChange}
                    style={inputStyle}
                  />
                </div>
              )}
            </div>

            <div style={passwordSectionStyle}>
              <h3 style={{ marginBottom: '1rem', color: '#667eea' }}>Changer le mot de passe (optionnel)</h3>
              
              <div style={formGridStyle}>
                <div style={formGroupStyle}>
                  <label style={formLabelStyle}>Nouveau mot de passe</label>
                  <input
                    type="password"
                    name="mot_de_passe"
                    value={formData.mot_de_passe}
                    onChange={handleChange}
                    style={inputStyle}
                    placeholder="Laisser vide pour ne pas changer"
                  />
                </div>

                <div style={formGroupStyle}>
                  <label style={formLabelStyle}>Confirmer le mot de passe</label>
                  <input
                    type="password"
                    name="confirmer_mot_de_passe"
                    value={formData.confirmer_mot_de_passe}
                    onChange={handleChange}
                    style={inputStyle}
                    placeholder="Confirmer le nouveau mot de passe"
                  />
                </div>
              </div>
            </div>

            <div style={buttonGroupStyle}>
              <button type="button" onClick={() => setIsEditing(false)} style={cancelButtonStyle}>
                Annuler
              </button>
              <button type="submit" disabled={loading} style={saveButtonStyle}>
                {loading ? '⏳ Enregistrement...' : '💾 Enregistrer'}
              </button>
            </div>
          </form>
        )}
      </div>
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
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  marginBottom: '2rem',
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
};

const logoutButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const contentStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  maxWidth: '900px',
  margin: '0 auto',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee',
  color: '#c33',
  padding: '1rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  border: '2px solid #fcc',
};

const successStyle: React.CSSProperties = {
  backgroundColor: '#d4edda',
  color: '#155724',
  padding: '1rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  border: '2px solid #c3e6cb',
};

const displayModeStyle: React.CSSProperties = {
  width: '100%',
};

const infoSectionStyle: React.CSSProperties = {
  width: '100%',
};

const infoGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const infoItemStyle: React.CSSProperties = {
  padding: '1rem',
  backgroundColor: '#f8f9fa',
  borderRadius: '10px',
  border: '2px solid #e9ecef',
};

const labelStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.9rem',
  color: '#666',
  marginBottom: '0.5rem',
  fontWeight: '600',
};

const valueStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#1a1a2e',
  fontWeight: '500',
};

const editButtonStyle: React.CSSProperties = {
  width: '100%',
  padding: '14px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1.1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const formStyle: React.CSSProperties = {
  width: '100%',
};

const formGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const formGroupStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
};

const formLabelStyle: React.CSSProperties = {
  marginBottom: '0.5rem',
  fontSize: '0.95rem',
  color: '#333',
  fontWeight: '600',
};

const inputStyle: React.CSSProperties = {
  padding: '12px 16px',
  fontSize: '1rem',
  border: '2px solid #e0e0e0',
  borderRadius: '10px',
  transition: 'all 0.3s',
};

const passwordSectionStyle: React.CSSProperties = {
  marginTop: '2rem',
  padding: '1.5rem',
  backgroundColor: '#f8f9fa',
  borderRadius: '10px',
  marginBottom: '2rem',
};

const buttonGroupStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
  justifyContent: 'flex-end',
};

const cancelButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  backgroundColor: '#6c757d',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const saveButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

export default ProfilePage;
