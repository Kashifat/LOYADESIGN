import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { authService } from '../../services/authService';
import { catalogueService } from '../../services/catalogueService';
import { commandesService } from '../../services/commandesService';
import { rdvService } from '../../services/rdvService';

const AdminStatistiques: React.FC = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalClients: 0,
    totalConseillers: 0,
    totalAdmins: 0,
    totalProduits: 0,
    totalCategories: 0,
    totalRendezVous: 0,
    rdvEnAttente: 0,
    rdvConfirme: 0,
    rdvTermine: 0,
    rdvAnnule: 0,
    produitsStockFaible: 0,
    conseillerActifs: 0,
  });

  useEffect(() => {
    chargerStatistiques();
  }, []);

  const chargerStatistiques = async () => {
    try {
      setLoading(true);
      const [
        clients,
        conseillers,
        admins,
        produits,
        categories,
        rendezVous,
      ] = await Promise.all([
        authService.getClients(),
        authService.getConseilleurs(),
        authService.getAdmins(),
        catalogueService.getProduits(),
        catalogueService.getCategories(),
        rdvService.getRendezVous(),
      ]);

      setStats({
        totalClients: clients.length,
        totalConseillers: conseillers.length,
        totalAdmins: admins.length,
        totalProduits: produits.length,
        totalCategories: categories.length,
        totalRendezVous: rendezVous.length,
        rdvEnAttente: rendezVous.filter((r: any) => r.statut === 'en_attente').length,
        rdvConfirme: rendezVous.filter((r: any) => r.statut === 'confirme').length,
        rdvTermine: rendezVous.filter((r: any) => r.statut === 'termine').length,
        rdvAnnule: rendezVous.filter((r: any) => r.statut === 'annule').length,
        produitsStockFaible: produits.filter((p: any) => p.stock <= 10).length,
        conseillerActifs: conseillers.filter((c: any) => c.actif === 1).length,
      });
    } catch (err) {
      console.error('Erreur chargement statistiques:', err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Chargement des statistiques...</p>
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
          <h1 style={{ fontSize: '2.5rem', marginTop: '1rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            📊 Statistiques de la plateforme
          </h1>
          <p style={{ color: '#666', fontSize: '1.1rem' }}>Vue d'ensemble de toutes les données</p>
        </div>
        <button onClick={chargerStatistiques} style={refreshButtonStyle}>
          🔄 Actualiser
        </button>
      </div>

      {/* Utilisateurs */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>👥 Utilisateurs</h2>
        <div style={gridStyle}>
          <div style={{ ...cardStyle, borderTop: '4px solid #667eea' }}>
            <div style={iconStyle}>👥</div>
            <div style={numberStyle}>{stats.totalClients}</div>
            <div style={labelStyle}>Clients</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #764ba2' }}>
            <div style={iconStyle}>👨‍💼</div>
            <div style={numberStyle}>{stats.totalConseillers}</div>
            <div style={labelStyle}>Conseillers</div>
            <div style={subLabelStyle}>{stats.conseillerActifs} actifs</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #f093fb' }}>
            <div style={iconStyle}>🔐</div>
            <div style={numberStyle}>{stats.totalAdmins}</div>
            <div style={labelStyle}>Administrateurs</div>
          </div>
        </div>
      </div>

      {/* Catalogue */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>🛋️ Catalogue</h2>
        <div style={gridStyle}>
          <div style={{ ...cardStyle, borderTop: '4px solid #43e97b' }}>
            <div style={iconStyle}>📦</div>
            <div style={numberStyle}>{stats.totalProduits}</div>
            <div style={labelStyle}>Produits</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #fa709a' }}>
            <div style={iconStyle}>📁</div>
            <div style={numberStyle}>{stats.totalCategories}</div>
            <div style={labelStyle}>Catégories</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #ff6b6b' }}>
            <div style={iconStyle}>⚠️</div>
            <div style={numberStyle}>{stats.produitsStockFaible}</div>
            <div style={labelStyle}>Stock faible</div>
            <div style={subLabelStyle}>≤ 10 unités</div>
          </div>
        </div>
      </div>

      {/* Rendez-vous */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>📅 Rendez-vous</h2>
        <div style={gridStyle}>
          <div style={{ ...cardStyle, borderTop: '4px solid #4facfe' }}>
            <div style={iconStyle}>📅</div>
            <div style={numberStyle}>{stats.totalRendezVous}</div>
            <div style={labelStyle}>Total RDV</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #ffa500' }}>
            <div style={iconStyle}>⏳</div>
            <div style={numberStyle}>{stats.rdvEnAttente}</div>
            <div style={labelStyle}>En attente</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #10b981' }}>
            <div style={iconStyle}>✅</div>
            <div style={numberStyle}>{stats.rdvConfirme}</div>
            <div style={labelStyle}>Confirmés</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #667eea' }}>
            <div style={iconStyle}>✔️</div>
            <div style={numberStyle}>{stats.rdvTermine}</div>
            <div style={labelStyle}>Terminés</div>
          </div>
          <div style={{ ...cardStyle, borderTop: '4px solid #dc3545' }}>
            <div style={iconStyle}>❌</div>
            <div style={numberStyle}>{stats.rdvAnnule}</div>
            <div style={labelStyle}>Annulés</div>
          </div>
        </div>
      </div>

      {/* Graphiques / Insights */}
      <div style={sectionStyle}>
        <h2 style={sectionTitleStyle}>💡 Aperçu rapide</h2>
        <div style={insightsContainerStyle}>
          <div style={insightCardStyle}>
            <div style={insightIconStyle}>📈</div>
            <div>
              <div style={insightTitleStyle}>Taux de confirmation RDV</div>
              <div style={insightValueStyle}>
                {stats.totalRendezVous > 0
                  ? Math.round(((stats.rdvConfirme + stats.rdvTermine) / stats.totalRendezVous) * 100)
                  : 0}%
              </div>
            </div>
          </div>
          <div style={insightCardStyle}>
            <div style={insightIconStyle}>👨‍💼</div>
            <div>
              <div style={insightTitleStyle}>Taux conseillers actifs</div>
              <div style={insightValueStyle}>
                {stats.totalConseillers > 0
                  ? Math.round((stats.conseillerActifs / stats.totalConseillers) * 100)
                  : 0}%
              </div>
            </div>
          </div>
          <div style={insightCardStyle}>
            <div style={insightIconStyle}>📦</div>
            <div>
              <div style={insightTitleStyle}>Produits par catégorie</div>
              <div style={insightValueStyle}>
                {stats.totalCategories > 0
                  ? Math.round(stats.totalProduits / stats.totalCategories)
                  : 0}
              </div>
            </div>
          </div>
        </div>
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

const refreshButtonStyle: React.CSSProperties = {
  padding: '12px 24px',
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  border: 'none',
  borderRadius: '10px',
  fontSize: '1rem',
  fontWeight: '600',
  cursor: 'pointer',
};

const sectionStyle: React.CSSProperties = {
  marginBottom: '2rem',
};

const sectionTitleStyle: React.CSSProperties = {
  fontSize: '1.8rem',
  marginBottom: '1.5rem',
  color: '#333',
  fontWeight: '700',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: '1.5rem',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '16px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  textAlign: 'center',
  transition: 'transform 0.3s',
};

const iconStyle: React.CSSProperties = {
  fontSize: '3rem',
  marginBottom: '1rem',
};

const numberStyle: React.CSSProperties = {
  fontSize: '3rem',
  fontWeight: 'bold',
  color: '#667eea',
  marginBottom: '0.5rem',
};

const labelStyle: React.CSSProperties = {
  fontSize: '1.1rem',
  color: '#666',
  fontWeight: '600',
};

const subLabelStyle: React.CSSProperties = {
  fontSize: '0.9rem',
  color: '#999',
  marginTop: '0.25rem',
};

const insightsContainerStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
  gap: '1.5rem',
};

const insightCardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '16px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.08)',
  display: 'flex',
  alignItems: 'center',
  gap: '1.5rem',
};

const insightIconStyle: React.CSSProperties = {
  fontSize: '3rem',
};

const insightTitleStyle: React.CSSProperties = {
  fontSize: '1rem',
  color: '#666',
  marginBottom: '0.5rem',
};

const insightValueStyle: React.CSSProperties = {
  fontSize: '2.5rem',
  fontWeight: 'bold',
  color: '#667eea',
};

export default AdminStatistiques;
