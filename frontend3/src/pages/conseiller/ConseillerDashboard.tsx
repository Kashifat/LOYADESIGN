import React, { useEffect, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { rdvService } from '../../services/rdvService';
import zoomService, { ReunionZoom } from '../../services/zoomService';
import { RendezVous, Conseiller } from '../../types';

const ConseillerDashboard: React.FC = () => {
  const { user, userType } = useAuth();
  const [rendezVous, setRendezVous] = useState<RendezVous[]>([]);
  const [reunionsZoom, setReunionsZoom] = useState<{ [key: number]: ReunionZoom }>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updateLoading, setUpdateLoading] = useState<number | null>(null);

  useEffect(() => {
    if (userType === 'conseiller' && user) {
      chargerRendezVous();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userType]);

  const chargerRendezVous = async () => {
    try {
      setLoading(true);
      const conseiller = user as Conseiller;
      const rdvs = await rdvService.getRendezVousConseiller(conseiller.id_conseiller);
      
      // Trier par date (plus récents en premier)
      const rdvsTries = rdvs.sort((a, b) => 
        new Date(b.date_rdv).getTime() - new Date(a.date_rdv).getTime()
      );
      
      setRendezVous(rdvsTries);
      
      // Charger les liens Zoom pour les RDV confirmés
      const zoomPromises = rdvsTries
        .filter(rdv => rdv.statut === 'confirme')
        .map(async (rdv) => {
          const idRdv = rdv.id_rdv || rdv.id_rendez_vous!;
          try {
            const reunion = await zoomService.getReunion(idRdv);
            return { idRdv, reunion };
          } catch {
            return { idRdv, reunion: null };
          }
        });
      
      const zoomResults = await Promise.all(zoomPromises);
      const zoomMap: { [key: number]: ReunionZoom } = {};
      zoomResults.forEach(({ idRdv, reunion }) => {
        if (reunion) zoomMap[idRdv] = reunion;
      });
      setReunionsZoom(zoomMap);
      
      setError('');
    } catch (err: any) {
      setError('Erreur lors du chargement des rendez-vous');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const changerStatut = async (idRdv: number, nouveauStatut: string) => {
    try {
      setUpdateLoading(idRdv);
      await rdvService.modifierStatutRendezVous(idRdv, nouveauStatut);
      
      // Afficher un message de succès AVANT de recharger
      if (nouveauStatut === 'confirme') {
        alert('✅ Rendez-vous confirmé ! Un email a été envoyé au client et au conseiller.');
      } else if (nouveauStatut === 'termine') {
        alert('🎯 Rendez-vous marqué comme terminé !');
      } else if (nouveauStatut === 'annule') {
        alert('❌ Rendez-vous annulé.');
      }
      
      // Recharger les rendez-vous pour obtenir les dernières données
      try {
        await chargerRendezVous();
      } catch (reloadErr) {
        console.warn('Erreur lors du rechargement, mais le statut a été mis à jour:', reloadErr);
      }
      
      setError('');
    } catch (err: any) {
      setError('Erreur lors de la mise à jour du statut');
      console.error(err);
      alert('❌ Erreur lors de la mise à jour du statut');
    } finally {
      setUpdateLoading(null);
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

  const conseiller = user as Conseiller;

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

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <div>
          <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            👨‍💼 Tableau de bord Conseiller
          </h1>
          <p style={{ fontSize: '1.1rem', color: '#666' }}>
            Bienvenue, {conseiller.prenom} {conseiller.nom}
          </p>
          {conseiller.specialite && (
            <p style={{ color: '#999', marginTop: '0.5rem' }}>
              Spécialité : <strong>{conseiller.specialite}</strong>
            </p>
          )}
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
              {rendezVous.length}
            </div>
            <div style={{ color: '#666' }}>Total rendez-vous</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>⏰</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
              {rendezVous.filter(r => r.statut === 'en_attente').length}
            </div>
            <div style={{ color: '#666' }}>En attente</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>✅</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
              {rendezVous.filter(r => r.statut === 'confirme').length}
            </div>
            <div style={{ color: '#666' }}>Confirmés</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>🎯</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#06b6d4' }}>
              {rendezVous.filter(r => r.statut === 'termine').length}
            </div>
            <div style={{ color: '#666' }}>Terminés</div>
          </div>
        </div>
      </div>

      <div style={sectionStyle}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '10px' }}>
          📋 Mes rendez-vous
        </h2>

        {rendezVous.length === 0 ? (
          <div style={emptyStateStyle}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📭</div>
            <h3 style={{ fontSize: '1.5rem', marginBottom: '0.5rem' }}>Aucun rendez-vous</h3>
            <p style={{ color: '#666' }}>Vous n'avez pas encore de rendez-vous programmés.</p>
          </div>
        ) : (
          <div style={rdvListStyle}>
            {rendezVous.map((rdv) => {
              const rdvId = rdv.id_rdv || rdv.id_rendez_vous;
              return (
              <div key={rdvId} style={rdvCardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'start', marginBottom: '1rem' }}>
                  <div>
                    <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem', color: '#1a1a2e' }}>
                      {rdv.nom_client || 'Client'}
                    </h3>
                    <div style={{ display: 'flex', gap: '10px', marginBottom: '0.5rem' }}>
                      {getStatutBadge(rdv.statut)}
                      {getCanalBadge(rdv.canal)}
                    </div>
                  </div>
                  <div style={{ fontSize: '2rem' }}>
                    {rdv.statut === 'confirme' ? '✅' : rdv.statut === 'annule' ? '❌' : rdv.statut === 'termine' ? '🎯' : '⏰'}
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
                  
                  {/* Afficher le lien Zoom si disponible */}
                  {rdv.statut === 'confirme' && reunionsZoom[rdvId!] && (
                    <div style={{ marginTop: '15px', padding: '15px', backgroundColor: '#e3f2fd', borderRadius: '8px', border: '2px solid #2196f3' }}>
                      <p style={{ fontWeight: 'bold', color: '#1976d2', marginBottom: '10px' }}>
                        🎥 Réunion Zoom
                      </p>
                      <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
                        <a 
                          href={reunionsZoom[rdvId!].lien_demarrer || reunionsZoom[rdvId!].lien_rejoindre}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'inline-block',
                            padding: '10px 20px',
                            backgroundColor: '#4caf50',
                            color: 'white',
                            borderRadius: '5px',
                            textDecoration: 'none',
                            fontWeight: 'bold'
                          }}
                        >
                          🚀 DÉMARRER la réunion (hôte)
                        </a>
                        <a 
                          href={reunionsZoom[rdvId!].lien_rejoindre}
                          target="_blank"
                          rel="noopener noreferrer"
                          style={{ 
                            display: 'inline-block',
                            padding: '10px 20px',
                            backgroundColor: '#2196f3',
                            color: 'white',
                            borderRadius: '5px',
                            textDecoration: 'none',
                            fontWeight: 'bold'
                          }}
                        >
                          🔗 Rejoindre (participant)
                        </a>
                      </div>
                      {reunionsZoom[rdvId!].mot_de_passe && (
                        <p style={{ fontSize: '12px', color: '#555', marginTop: '10px' }}>
                          🔑 Mot de passe : <strong>{reunionsZoom[rdvId!].mot_de_passe}</strong>
                        </p>
                      )}
                    </div>
                  )}
                </div>

                {rdv.statut === 'en_attente' && rdvId && (
                  <div style={actionsStyle}>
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
                  </div>
                )}

                {rdv.statut === 'confirme' && rdvId && (
                  <div style={actionsStyle}>
                    <button
                      onClick={() => changerStatut(rdvId, 'termine')}
                      disabled={updateLoading === rdvId}
                      style={terminerButtonStyle}
                    >
                      {updateLoading === rdvId ? '⏳' : '🎯'} Marquer comme terminé
                    </button>
                  </div>
                )}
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
  transition: 'all 0.3s',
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
};

const confirmButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const cancelButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
};

const terminerButtonStyle: React.CSSProperties = {
  flex: 1,
  padding: '12px 20px',
  background: 'linear-gradient(135deg, #06b6d4 0%, #0891b2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
  transition: 'all 0.3s',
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

export default ConseillerDashboard;
