import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { rdvService } from '../../services/rdvService';
import { authService } from '../../services/authService';
import { RendezVous } from '../../types';

const AdminRendezVous: React.FC = () => {
  const navigate = useNavigate();
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [filteredRdv, setFilteredRdv] = useState<RendezVous[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterStatut, setFilterStatut] = useState<string>('tous');
  const [updateLoading, setUpdateLoading] = useState<number | null>(null);

  useEffect(() => {
    chargerRendezVous();
  }, []);

  useEffect(() => {
    filtrerRendezVous();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filterStatut, rendezVous]);

  const chargerRendezVous = async () => {
    try {
      setLoading(true);
      const rdvs = await rdvService.getRendezVous();
      
      // Enrichir avec les noms des clients et conseillers
      const rdvsEnrichis = await Promise.all(
        rdvs.map(async (rdv) => {
          try {
            const [client, conseiller] = await Promise.all([
              authService.getClient(rdv.id_client),
              authService.getConseiller(rdv.id_conseiller)
            ]);
            return {
              ...rdv,
              nom_client: `${client.prenom} ${client.nom}`,
              nom_conseiller: `${conseiller.prenom} ${conseiller.nom}`
            };
          } catch (err) {
            return rdv;
          }
        })
      );

      // Trier par date (plus récents en premier)
      const rdvsTries = rdvsEnrichis.sort((a, b) => 
        new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime()
      );
      
      setRendezVous(rdvsTries);
      setError('');
    } catch (err: any) {
      setError('Erreur lors du chargement des rendez-vous');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtrerRendezVous = () => {
    if (filterStatut === 'tous') {
      setFilteredRdv(rendezVous);
    } else {
      setFilteredRdv(rendezVous.filter(rdv => rdv.statut === filterStatut));
    }
  };

  const changerStatut = async (idRdv: number, nouveauStatut: string) => {
    try {
      setUpdateLoading(idRdv);
      await rdvService.modifierStatutRendezVous(idRdv, nouveauStatut);
      
      // Mettre à jour localement
      setRendezVous(prev => 
        prev.map(rdv => {
          const currentId = rdv.id_rdv || rdv.id_rendez_vous;
          return currentId === idRdv 
            ? { ...rdv, statut: nouveauStatut as any }
            : rdv;
        })
      );
      
      setError('');
    } catch (err: any) {
      setError('Erreur lors de la mise à jour du statut');
      console.error(err);
    } finally {
      setUpdateLoading(null);
    }
  };

  const supprimerRdv = async (idRdv: number) => {
    if (!window.confirm('Êtes-vous sûr de vouloir supprimer ce rendez-vous ?')) {
      return;
    }

    try {
      await rdvService.supprimerRendezVous(idRdv);
      setRendezVous(prev => prev.filter(rdv => (rdv.id_rdv || rdv.id_rendez_vous) !== idRdv));
    } catch (err: any) {
      setError('Erreur lors de la suppression');
      console.error(err);
    }
  };

  const getStatutBadge = (statut: string) => {
    const styles: any = {
      en_attente: { bg: '#fff3cd', color: '#856404', text: 'En attente' },
      confirme: { bg: '#d4edda', color: '#155724', text: 'Confirmé' },
      annule: { bg: '#f8d7da', color: '#721c24', text: 'Annulé' },
      termine: { bg: '#d1ecf1', color: '#0c5460', text: 'Terminé' },
    };
    
    const style = styles[statut] || styles.en_attente;
    
    return (
      <span style={{
        padding: '6px 12px',
        borderRadius: '20px',
        fontSize: '0.85rem',
        fontWeight: '600',
        backgroundColor: style.bg,
        color: style.color,
      }}>
        {style.text}
      </span>
    );
  };

  const getCanalBadge = (canal: string) => {
    return (
      <span style={{
        padding: '4px 10px',
        borderRadius: '15px',
        fontSize: '0.8rem',
        backgroundColor: canal === 'en_ligne' ? '#e7f3ff' : '#f0e6ff',
        color: canal === 'en_ligne' ? '#0066cc' : '#6600cc',
      }}>
        {canal === 'en_ligne' ? '💻 En ligne' : '🏢 En magasin'}
      </span>
    );
  };

  const getStatistiques = () => {
    return {
      total: rendezVous.length,
      en_attente: rendezVous.filter(r => r.statut === 'en_attente').length,
      confirme: rendezVous.filter(r => r.statut === 'confirme').length,
      termine: rendezVous.filter(r => r.statut === 'termine').length,
      annule: rendezVous.filter(r => r.statut === 'annule').length,
    };
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Chargement des rendez-vous...</p>
        </div>
      </div>
    );
  }

  const stats = getStatistiques();

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <button onClick={() => navigate('/admin')} style={backButtonStyle}>
            ← Retour au dashboard
          </button>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', marginTop: '1rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            📅 Gestion des Rendez-vous
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>
            Vue d'ensemble de tous les rendez-vous
          </p>
        </div>
      </div>

      {error && (
        <div style={errorStyle}>
          ⚠️ {error}
        </div>
      )}

      <div style={statsContainerStyle}>
        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>📅</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
              {stats.total}
            </div>
            <div style={{ color: '#666' }}>Total</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>⏰</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
              {stats.en_attente}
            </div>
            <div style={{ color: '#666' }}>En attente</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>✅</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
              {stats.confirme}
            </div>
            <div style={{ color: '#666' }}>Confirmés</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>🎯</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#06b6d4' }}>
              {stats.termine}
            </div>
            <div style={{ color: '#666' }}>Terminés</div>
          </div>
        </div>
      </div>

      <div style={filtersStyle}>
        <label style={{ fontWeight: '600', marginRight: '1rem' }}>Filtrer par statut :</label>
        <select 
          value={filterStatut} 
          onChange={(e) => setFilterStatut(e.target.value)}
          style={selectStyle}
        >
          <option value="tous">Tous</option>
          <option value="en_attente">En attente</option>
          <option value="confirme">Confirmés</option>
          <option value="termine">Terminés</option>
          <option value="annule">Annulés</option>
        </select>
      </div>

      <div style={sectionStyle}>
        {filteredRdv.length === 0 ? (
          <div style={emptyStateStyle}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Aucun rendez-vous</h3>
            <p style={{ color: '#666' }}>Aucun rendez-vous ne correspond aux filtres sélectionnés.</p>
          </div>
        ) : (
          <div style={rdvListStyle}>
            {filteredRdv.map((rdv) => {
              const rdvId = rdv.id_rdv || rdv.id_rendez_vous;
              return (
                <div key={rdvId} style={rdvCardStyle}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                    <div>
                      <div style={{ fontSize: '0.85rem', color: '#999', marginBottom: '0.3rem', fontWeight: '500' }}>
                        ID RDV: #{rdvId} | Client ID: #{rdv.id_client} | Conseiller ID: #{rdv.id_conseiller}
                      </div>
                      <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: '#1a1a2e' }}>
                        👤 {rdv.nom_client || 'Client'}
                      </h3>
                      <p style={{ color: '#666', marginBottom: '0.5rem' }}>
                        👨‍💼 Conseiller : {rdv.nom_conseiller || 'Non assigné'}
                      </p>
                      <div style={{ display: 'flex', gap: '10px', marginBottom: '0.5rem' }}>
                        {getStatutBadge(rdv.statut)}
                        {getCanalBadge(rdv.canal)}
                      </div>
                    </div>
                  </div>

                  <div style={rdvDetailsStyle}>
                    <div style={rdvDetailItemStyle}>
                      <span style={{ color: '#666' }}>📅 Date :</span>
                      <strong>{new Date(rdv.date_rdv).toLocaleString('fr-FR', {
                        dateStyle: 'full',
                        timeStyle: 'short'
                      })}</strong>
                    </div>

                    <div style={rdvDetailItemStyle}>
                      <span style={{ color: '#666' }}>⏱️ Durée :</span>
                      <strong>{rdv.duree} minutes</strong>
                    </div>

                    {rdv.commentaire_client && (
                      <div style={rdvDetailItemStyle}>
                        <span style={{ color: '#666' }}>💬 Commentaire :</span>
                        <span style={{ fontStyle: 'italic', color: '#555' }}>{rdv.commentaire_client}</span>
                      </div>
                    )}
                  </div>

                  <div style={actionsStyle}>
                    {rdv.statut === 'en_attente' && rdvId && (
                      <>
                        <button
                          onClick={() => changerStatut(rdvId, 'confirme')}
                          disabled={updateLoading === rdvId}
                          style={confirmButtonStyle}
                        >
                          {updateLoading === rdvId ? '⏳' : '✅'} Confirmer
                        </button>
                        <button
                          onClick={() => changerStatut(rdvId, 'annule')}
                          disabled={updateLoading === rdvId}
                          style={cancelButtonStyle}
                        >
                          {updateLoading === rdvId ? '⏳' : '❌'} Annuler
                        </button>
                      </>
                    )}

                    {rdv.statut === 'confirme' && rdvId && (
                      <button
                        onClick={() => changerStatut(rdvId, 'termine')}
                        disabled={updateLoading === rdvId}
                        style={terminerButtonStyle}
                      >
                        {updateLoading === rdvId ? '⏳' : '🎯'} Marquer comme terminé
                      </button>
                    )}

                    {rdvId && (
                      <button
                        onClick={() => supprimerRdv(rdvId)}
                        style={deleteButtonStyle}
                      >
                        🗑️ Supprimer
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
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
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
  marginBottom: '2rem',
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

const statsContainerStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1.5rem',
  marginBottom: '2rem',
};

const statCardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '15px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  display: 'flex',
  alignItems: 'center',
  gap: '1rem',
};

const filtersStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '1.5rem',
  borderRadius: '15px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  marginBottom: '2rem',
  display: 'flex',
  alignItems: 'center',
};

const selectStyle: React.CSSProperties = {
  padding: '10px 15px',
  fontSize: '1rem',
  border: '2px solid #e0e0e0',
  borderRadius: '10px',
  cursor: 'pointer',
};

const sectionStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
};

const rdvListStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '1.5rem',
};

const rdvCardStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '1.5rem',
  borderRadius: '15px',
  border: '2px solid #e9ecef',
};

const rdvDetailsStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '0.75rem',
  marginBottom: '1rem',
};

const rdvDetailItemStyle: React.CSSProperties = {
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
  padding: '0.5rem 0',
  borderBottom: '1px solid #e9ecef',
};

const actionsStyle: React.CSSProperties = {
  display: 'flex',
  gap: '1rem',
  marginTop: '1rem',
  paddingTop: '1rem',
  borderTop: '2px solid #dee2e6',
  flexWrap: 'wrap',
};

const confirmButtonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '150px',
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const cancelButtonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '150px',
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const terminerButtonStyle: React.CSSProperties = {
  flex: 1,
  minWidth: '150px',
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const deleteButtonStyle: React.CSSProperties = {
  padding: '12px 20px',
  backgroundColor: '#dc3545',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const emptyStateStyle: React.CSSProperties = {
  textAlign: 'center',
  padding: '4rem 2rem',
  color: '#666',
};

const errorStyle: React.CSSProperties = {
  backgroundColor: '#fee',
  color: '#c33',
  padding: '1rem',
  borderRadius: '10px',
  marginBottom: '1.5rem',
  border: '2px solid #fcc',
};

export default AdminRendezVous;
