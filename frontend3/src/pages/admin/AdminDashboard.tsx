import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const modules = [
    {
      title: 'Gestion des Clients',
      description: 'Voir, modifier et supprimer les comptes clients',
      icon: '👥',
      path: '/admin/clients',
      color: '#667eea'
    },
    {
      title: 'Gestion des Conseillers',
      description: 'Créer, modifier et gérer les conseillers',
      icon: '👨‍💼',
      path: '/admin/conseillers',
      color: '#764ba2'
    },
    {
      title: 'Gestion des Administrateurs',
      description: 'Gérer les comptes administrateurs',
      icon: '🔐',
      path: '/admin/administrateurs',
      color: '#f093fb'
    },
    {
      title: 'Rendez-vous',
      description: 'Voir et gérer tous les rendez-vous',
      icon: '📅',
      path: '/admin/rendez-vous',
      color: '#4facfe'
    },
    {
      title: 'Produits & Matériaux',
      description: 'Créer, modifier et supprimer les produits',
      icon: '🛋️',
      path: '/admin/produits',
      color: '#43e97b'
    },
    {
      title: 'Statistiques',
      description: 'Voir les statistiques d\'utilisation',
      icon: '📊',
      path: '/admin/statistiques',
      color: '#fa709a'
    },
    {
      title: 'Galerie Inspiration',
      description: 'Gérer les images de la galerie d\'inspiration',
      icon: '✨',
      path: '/admin/inspiration',
      color: '#f59e0b'
    }
  ];

  return (
    <div style={containerStyle}>
      <div style={headerStyle}>
        <h1>Tableau de bord Administrateur</h1>
        <p style={subtitleStyle}>
          Bienvenue, {(user as any)?.nom} {(user as any)?.prenom}
        </p>
      </div>

      <div style={gridStyle}>
        {modules.map((module, index) => (
          <div
            key={index}
            style={{...cardStyle, borderTop: `4px solid ${module.color}`}}
            onClick={() => navigate(module.path)}
          >
            <div style={iconStyle}>{module.icon}</div>
            <h3 style={cardTitleStyle}>{module.title}</h3>
            <p style={cardDescStyle}>{module.description}</p>
            <button style={{...buttonStyle, backgroundColor: module.color}}>
              Accéder →
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

const containerStyle: React.CSSProperties = {
  padding: '40px',
  maxWidth: '1400px',
  margin: '0 auto',
};

const headerStyle: React.CSSProperties = {
  marginBottom: '40px',
  textAlign: 'center',
};

const subtitleStyle: React.CSSProperties = {
  color: '#666',
  fontSize: '18px',
  marginTop: '10px',
};

const gridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: '30px',
};

const cardStyle: React.CSSProperties = {
  backgroundColor: 'white',
  padding: '30px',
  borderRadius: '12px',
  boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
  cursor: 'pointer',
  transition: 'transform 0.3s, box-shadow 0.3s',
};

const iconStyle: React.CSSProperties = {
  fontSize: '48px',
  marginBottom: '20px',
};

const cardTitleStyle: React.CSSProperties = {
  fontSize: '20px',
  fontWeight: 'bold',
  marginBottom: '10px',
  color: '#333',
};

const cardDescStyle: React.CSSProperties = {
  color: '#666',
  marginBottom: '20px',
  lineHeight: '1.6',
};

const buttonStyle: React.CSSProperties = {
  width: '100%',
  padding: '12px',
  color: 'white',
  border: 'none',
  borderRadius: '8px',
  fontSize: '16px',
  fontWeight: 'bold',
  cursor: 'pointer',
};

export default AdminDashboard;
