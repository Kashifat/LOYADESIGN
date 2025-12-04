import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { commandesService } from '../../services/commandesService';
import { catalogueService } from '../../services/catalogueService';
import { rdvService } from '../../services/rdvService';
import { Client } from '../../types';

const ClientDashboard: React.FC = () => {
  const { user, userType } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    panierCount: 0,
    favorisCount: 0,
    rdvEnAttente: 0,
    commandesTotal: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userType === 'client' && user) {
      chargerStatistiques();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user, userType]);

  const chargerStatistiques = async () => {
    try {
      const client = user as Client;
      
      // Charger toutes les données en parallèle
      const [panierItems, favoris, rdvs, commandes] = await Promise.all([
        commandesService.getPanier(client.id_client),
        catalogueService.getFavoris(client.id_client),
        rdvService.getRendezVousClient(client.id_client),
        commandesService.getCommandes(client.id_client)
      ]);
      
      const rdvEnAttente = rdvs.filter(r => r.statut === 'en_attente').length;
      
      setStats({
        panierCount: panierItems.length,
        favorisCount: favoris.length,
        rdvEnAttente,
        commandesTotal: commandes.length,
      });
    } catch (err) {
      console.error('Erreur chargement stats:', err);
    } finally {
      setLoading(false);
    }
  };

  const client = user as Client;

  if (loading) {
    return (
      <div style={containerStyle}>
        <div style={{ textAlign: 'center', padding: '3rem' }}>
          <div style={{ fontSize: '2rem', marginBottom: '1rem' }}>⏳</div>
          <p>Chargement...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1 style={{ fontSize: '2.5rem', marginBottom: '0.5rem', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
          👋 Bienvenue, {client.prenom} !
        </h1>
        <p style={{ fontSize: '1.1rem', color: '#666' }}>
          Que souhaitez-vous faire aujourd'hui ?
        </p>
      </div>

      <div style={statsContainerStyle}>
        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>🛒</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#667eea' }}>
              {stats.panierCount}
            </div>
            <div style={{ color: '#666' }}>Articles au panier</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>❤️</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#ef4444' }}>
              {stats.favorisCount}
            </div>
            <div style={{ color: '#666' }}>Favoris</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>📅</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#f59e0b' }}>
              {stats.rdvEnAttente}
            </div>
            <div style={{ color: '#666' }}>RDV en attente</div>
          </div>
        </div>

        <div style={statCardStyle}>
          <div style={{ fontSize: '2.5rem' }}>📦</div>
          <div>
            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: '#10b981' }}>
              {stats.commandesTotal}
            </div>
            <div style={{ color: '#666' }}>Commandes</div>
          </div>
        </div>
      </div>

      <div style={actionsContainerStyle}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '1.5rem' }}>🎯 Actions rapides</h2>
        
        <div style={cardsGridStyle}>
          <div style={actionCardStyle} onClick={() => navigate('/client/produits')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛋️</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Parcourir le catalogue</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Découvrez nos produits et matériaux</p>
          </div>

          <div style={actionCardStyle} onClick={() => navigate('/client/panier')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>🛒</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Mon panier</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>
              {stats.panierCount > 0 ? `${stats.panierCount} article(s)` : 'Votre panier est vide'}
            </p>
          </div>

          <div style={actionCardStyle} onClick={() => navigate('/client/rendez-vous')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Rendez-vous</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Prendre RDV avec un conseiller</p>
          </div>

          <div style={actionCardStyle} onClick={() => navigate('/client/favoris')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>❤️</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Mes favoris</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Vos produits préférés</p>
          </div>

          <div style={actionCardStyle} onClick={() => navigate('/client/compte')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>👤</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Mon compte</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Gérer mes informations</p>
          </div>

          <div style={actionCardStyle} onClick={() => navigate('/client/inspiration')}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>✨</div>
            <h3 style={{ fontSize: '1.3rem', marginBottom: '0.5rem' }}>Inspiration</h3>
            <p style={{ color: '#666', fontSize: '0.9rem' }}>Idées et tendances déco</p>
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

const actionsContainerStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '2rem',
  borderRadius: '20px',
  boxShadow: '0 4px 20px rgba(0,0,0,0.1)',
};

const cardsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))',
  gap: '1.5rem',
};

const actionCardStyle: React.CSSProperties = {
  backgroundColor: '#f8f9fa',
  padding: '2rem',
  borderRadius: '15px',
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s',
  border: '2px solid #e9ecef',
};

export default ClientDashboard;
